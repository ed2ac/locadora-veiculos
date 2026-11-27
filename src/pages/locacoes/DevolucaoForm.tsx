import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { TextArea } from "../../components/TextArea";
import type { Categoria } from "../../models/Categoria";
import { calcularDiarias, calcularValorLocacao, type Locacao } from "../../models/Locacao";
import type { Veiculo } from "../../models/Veiculo";
import { niveisCombustivel, type NivelCombustivel } from "../../models/Vistoria";
import { categoriaService } from "../../service/categoriaService";
import { formatarMoeda } from "../../service/formatacao";
import { locacaoService } from "../../service/locacaoService";
import { modeloService } from "../../service/modeloService";
import { veiculoService } from "../../service/veiculoService";
import { vistoriaService } from "../../service/vistoriaService";

// RF11: vistoria de devolução e finalização da locação
export function DevolucaoForm() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const [locacao, setLocacao] = useState<Locacao | null>(null);
  const [veiculo, setVeiculo] = useState<Veiculo | null>(null);
  const [categoria, setCategoria] = useState<Categoria | null>(null);
  const [dataReal, setDataReal] = useState("");
  const [km, setKm] = useState(0);
  const [combustivel, setCombustivel] = useState<NivelCombustivel>("CHEIO");
  const [observacoes, setObservacoes] = useState("");
  const [erros, setErros] = useState<Record<string, string>>({});

  useEffect(() => {
    (async () => {
      const l = await locacaoService.buscarPorId(id);
      const v = await veiculoService.buscarPorId(l.veiculoId);
      const m = await modeloService.buscarPorId(v.modeloId);
      setLocacao(l); setVeiculo(v); setKm(l.kmRetirada);
      setCategoria(await categoriaService.buscarPorId(m.categoriaId));
    })();
  }, [id]);

  if (!locacao || !veiculo || !categoria) return <p>Carregando...</p>;

  const valorFinal = dataReal > locacao.dataRetirada ? calcularValorLocacao(locacao.dataRetirada, dataReal, categoria.valorLocacao) : 0;

  const finalizar = async () => {
    const novos: Record<string, string> = {};
    if (!dataReal) novos.dataReal = "Informe a data de devolução.";
    else if (dataReal <= locacao.dataRetirada) novos.dataReal = "A devolução deve ser depois da retirada.";
    if (km < locacao.kmRetirada) novos.km = `O km de devolução não pode ser menor que o da retirada (${locacao.kmRetirada}).`;   // RN04
    setErros(novos);
    if (Object.keys(novos).length) return;

    await vistoriaService.criar({ tipo: "DEVOLUCAO", data: dataReal, km, nivelCombustivel: combustivel, observacoes, locacaoId: id });
    await locacaoService.atualizar(id, {   // recalcula o valor com as diárias reais e finaliza
      ...locacao, dataDevolucaoReal: dataReal, kmDevolucao: km, valorTotal: valorFinal, status: "FINALIZADA",
    });
    await veiculoService.atualizar(veiculo.id ?? "", { ...veiculo, kmRodado: km });   // atualiza o km do veículo
    navigate(`/locacoes/${id}`, { state: { mensagem: { type: "success", message: "Devolução registrada e locação finalizada." } } });
  };

  return (
    <Card title={`Devolução do veículo ${veiculo.placa}`}
      footer={<div className="d-flex gap-2">
        <Button label="Finalizar locação" variant="success" onClick={finalizar} />
        <Button label="Voltar" variant="secondary" onClick={() => navigate(`/locacoes/${id}`)} />
      </div>}>
      <div className="row">
        <div className="col-md-6">
          <Input label="Data de devolução" name="dataReal" type="datetime-local" value={dataReal} error={erros.dataReal} onChange={setDataReal} />
        </div>
        <div className="col-md-3">
          <Input label="Km na devolução" name="km" type="number" value={km} error={erros.km} onChange={(v) => setKm(Number(v))} />
        </div>
        <div className="col-md-3">
          <Select label="Combustível" name="combustivel" value={combustivel}
            options={niveisCombustivel.map((n) => ({ value: n, label: n }))}
            onChange={(v) => setCombustivel((v || "CHEIO") as NivelCombustivel)} />
        </div>
      </div>
      <TextArea label="Observações da vistoria" name="observacoes" value={observacoes} onChange={setObservacoes} />
      {valorFinal > 0 && (
        <div className="alert alert-info mb-0">
          {calcularDiarias(locacao.dataRetirada, dataReal)} diária(s) de {formatarMoeda(categoria.valorLocacao)} =
          <strong> {formatarMoeda(valorFinal)}</strong> (previsto: {formatarMoeda(locacao.valorTotal)})
        </div>
      )}
    </Card>
  );
}
