import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert, type Mensagem } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { TextArea } from "../../components/TextArea";
import type { Categoria } from "../../models/Categoria";
import { cnhVencida, type Cliente } from "../../models/Cliente";
import { gerarNumeroContrato } from "../../models/Contrato";
import { calcularDiarias, calcularValorLocacao, locacaoInicial, type Locacao } from "../../models/Locacao";
import type { Manutencao } from "../../models/Manutencao";
import type { Modelo } from "../../models/Modelo";
import { situacaoVeiculo, type Veiculo } from "../../models/Veiculo";
import { niveisCombustivel, type NivelCombustivel } from "../../models/Vistoria";
import { categoriaService } from "../../service/categoriaService";
import { clienteService } from "../../service/clienteService";
import { contratoService } from "../../service/contratoService";
import { formatarMoeda, hoje } from "../../service/formatacao";
import { locacaoService } from "../../service/locacaoService";
import { manutencaoService } from "../../service/manutencaoService";
import { modeloService } from "../../service/modeloService";
import { veiculoService } from "../../service/veiculoService";
import { vistoriaService } from "../../service/vistoriaService";

// RF07 a RF10: registrar a locação, gerar o contrato e a vistoria de retirada
export function LocacaoForm() {
  const navigate = useNavigate();
  const [locacao, setLocacao] = useState<Locacao>(locacaoInicial);
  const [combustivel, setCombustivel] = useState<NivelCombustivel>("CHEIO");
  const [observacoes, setObservacoes] = useState("");
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [locacoes, setLocacoes] = useState<Locacao[]>([]);
  const [manutencoes, setManutencoes] = useState<Manutencao[]>([]);
  const [erros, setErros] = useState<Record<string, string>>({});
  const [mensagem, setMensagem] = useState<Mensagem | null>(null);

  useEffect(() => {
    Promise.all([clienteService.listar(), veiculoService.listar(), modeloService.listar(), categoriaService.listar(),
      locacaoService.listar(), manutencaoService.listar()])
      .then(([c, v, mo, ca, lo, ma]) => { setClientes(c); setVeiculos(v); setModelos(mo); setCategorias(ca); setLocacoes(lo); setManutencoes(ma); })
      .catch(() => setMensagem({ type: "danger", message: "Não foi possível acessar a API. O JSON Server está rodando?" }));
  }, []);

  // RN01: só aparecem veículos disponíveis (sem locação em aberto e fora de manutenção)
  const disponiveis = veiculos.filter((v) => situacaoVeiculo(v, locacoes, manutencoes, hoje()) === "DISPONIVEL");
  const veiculo = veiculos.find((v) => v.id === locacao.veiculoId);
  const categoria = categorias.find((c) => c.id === modelos.find((m) => m.id === veiculo?.modeloId)?.categoriaId);
  const datasOk = locacao.dataRetirada && locacao.dataDevolucaoPrevista && locacao.dataDevolucaoPrevista > locacao.dataRetirada;
  const diarias = datasOk ? calcularDiarias(locacao.dataRetirada, locacao.dataDevolucaoPrevista) : 0;
  const valorPrevisto = datasOk && categoria ? calcularValorLocacao(locacao.dataRetirada, locacao.dataDevolucaoPrevista, categoria.valorLocacao) : 0;

  const salvar = async () => {
    const novos: Record<string, string> = {};
    const cliente = clientes.find((c) => c.id === locacao.clienteId);
    if (!cliente) novos.clienteId = "Selecione o cliente.";
    if (!veiculo) novos.veiculoId = "Selecione o veículo.";
    if (!locacao.dataRetirada) novos.dataRetirada = "Informe a data de retirada.";
    if (!locacao.dataDevolucaoPrevista) novos.dataDevolucaoPrevista = "Informe a devolução prevista.";
    else if (locacao.dataDevolucaoPrevista <= locacao.dataRetirada)
      novos.dataDevolucaoPrevista = "A devolução deve ser depois da retirada.";   // RN02
    if (cliente && locacao.dataRetirada && cnhVencida(cliente, locacao.dataRetirada))
      novos.clienteId = "A CNH deste cliente está vencida na data da retirada.";   // RN03
    // RN01: confere de novo na API, caso o veículo tenha sido locado em outra tela
    const abertas = (await locacaoService.listar()).filter((l) => l.status === "ABERTA");
    if (veiculo && abertas.some((l) => l.veiculoId === veiculo.id)) novos.veiculoId = "Este veículo já tem uma locação em aberto.";
    setErros(novos);
    if (Object.keys(novos).length || !veiculo || !categoria) return;

    const criada = await locacaoService.criar({
      ...locacao, kmRetirada: veiculo.kmRodado, valorTotal: valorPrevisto, status: "ABERTA",
    });
    const locacaoId = criada.id ?? "";
    const contratos = await contratoService.listar();
    await contratoService.criar({   // RF09: contrato gerado automaticamente
      numero: gerarNumeroContrato(contratos, new Date().getFullYear()),
      dataEmissao: hoje(),
      termos: `Locação do veículo ${veiculo.placa} por ${diarias} diária(s) de ${formatarMoeda(categoria.valorLocacao)}, `
        + `valor previsto de ${formatarMoeda(valorPrevisto)}. O cliente se responsabiliza pelo veículo até a devolução.`,
      locacaoId,
    });
    await vistoriaService.criar({   // RF10: vistoria de retirada
      tipo: "RETIRADA", data: locacao.dataRetirada, km: veiculo.kmRodado,
      nivelCombustivel: combustivel, observacoes, locacaoId,
    });
    navigate(`/locacoes/${locacaoId}`, { state: { mensagem: { type: "success", message: "Locação registrada e contrato gerado." } } });
  };

  return (
    <Card title="Nova locação"
      footer={<div className="d-flex gap-2">
        <Button label="Registrar locação" onClick={salvar} />
        <Button label="Voltar" variant="secondary" onClick={() => navigate("/locacoes")} />
      </div>}>
      {mensagem && <Alert {...mensagem} />}
      <div className="row">
        <div className="col-md-6">
          <Select label="Cliente" name="clienteId" value={locacao.clienteId} error={erros.clienteId}
            options={clientes.map((c) => ({ value: c.id ?? "", label: `${c.nome} (CPF ${c.cpf})` }))}
            onChange={(v) => setLocacao({ ...locacao, clienteId: v })} />
        </div>
        <div className="col-md-6">
          <Select label="Veículo disponível" name="veiculoId" value={locacao.veiculoId} error={erros.veiculoId}
            options={disponiveis.map((v) => ({ value: v.id ?? "", label: `${v.placa} - ${modelos.find((m) => m.id === v.modeloId)?.nome ?? ""}` }))}
            onChange={(v) => setLocacao({ ...locacao, veiculoId: v })} />
        </div>
        <div className="col-md-6">
          <Input label="Data de retirada" name="dataRetirada" type="datetime-local" value={locacao.dataRetirada}
            error={erros.dataRetirada} onChange={(v) => setLocacao({ ...locacao, dataRetirada: v })} />
        </div>
        <div className="col-md-6">
          <Input label="Devolução prevista" name="dataDevolucaoPrevista" type="datetime-local" value={locacao.dataDevolucaoPrevista}
            error={erros.dataDevolucaoPrevista} onChange={(v) => setLocacao({ ...locacao, dataDevolucaoPrevista: v })} />
        </div>
      </div>

      <div className="alert alert-info">
        {categoria ? `Categoria ${categoria.nome}: diária de ${formatarMoeda(categoria.valorLocacao)}. ` : "Selecione o veículo para ver a diária. "}
        {datasOk && categoria && <strong>{diarias} diária(s) = {formatarMoeda(valorPrevisto)}</strong>}
      </div>

      <h6 className="mt-3">Vistoria de retirada</h6>
      <div className="row">
        <div className="col-md-4">
          <Input label="Km na retirada" name="kmRetirada" type="number" value={veiculo?.kmRodado ?? 0} disabled onChange={() => undefined} />
        </div>
        <div className="col-md-4">
          <Select label="Nível de combustível" name="combustivel" value={combustivel}
            options={niveisCombustivel.map((n) => ({ value: n, label: n }))}
            onChange={(v) => setCombustivel((v || "CHEIO") as NivelCombustivel)} />
        </div>
      </div>
      <TextArea label="Observações" name="observacoes" value={observacoes} onChange={setObservacoes} />
    </Card>
  );
}
