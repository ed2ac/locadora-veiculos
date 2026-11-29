import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Alert, type Mensagem } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { Modal } from "../../components/Modal";
import { Select } from "../../components/Select";
import { Table } from "../../components/Table";
import type { Cliente } from "../../models/Cliente";
import type { Contrato } from "../../models/Contrato";
import { coresStatus, type Locacao } from "../../models/Locacao";
import type { Marca } from "../../models/Marca";
import type { Modelo } from "../../models/Modelo";
import { gerarNumeroNota, type NotaFiscal } from "../../models/NotaFiscal";
import { formasPagamento, pagamentoInicial, type FormaPagamento, type Pagamento, type StatusPagamento } from "../../models/Pagamento";
import type { Veiculo } from "../../models/Veiculo";
import type { Vistoria } from "../../models/Vistoria";
import { clienteService } from "../../service/clienteService";
import { contratoService } from "../../service/contratoService";
import { formatarData, formatarMoeda, hoje } from "../../service/formatacao";
import { locacaoService } from "../../service/locacaoService";
import { marcaService } from "../../service/marcaService";
import { modeloService } from "../../service/modeloService";
import { notaFiscalService } from "../../service/notaFiscalService";
import { pagamentoService } from "../../service/pagamentoService";
import { veiculoService } from "../../service/veiculoService";
import { vistoriaService } from "../../service/vistoriaService";

// RF15: todos os dados de uma locação em uma tela; RF12 pagamentos; RF13 nota fiscal
export function LocacaoDetalhe() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [locacao, setLocacao] = useState<Locacao | null>(null);
  const [cliente, setCliente] = useState<Cliente | null>(null);
  const [veiculo, setVeiculo] = useState<Veiculo | null>(null);
  const [modelo, setModelo] = useState<Modelo | null>(null);
  const [marca, setMarca] = useState<Marca | null>(null);
  const [contrato, setContrato] = useState<Contrato | null>(null);
  const [vistorias, setVistorias] = useState<Vistoria[]>([]);
  const [pagamentos, setPagamentos] = useState<Pagamento[]>([]);
  const [nota, setNota] = useState<NotaFiscal | null>(null);
  const [novoPagamento, setNovoPagamento] = useState<Pagamento>({ ...pagamentoInicial, data: hoje() });
  const [confirmarCancelamento, setConfirmarCancelamento] = useState(false);
  const [falhou, setFalhou] = useState(false);
  const [mensagem, setMensagem] = useState<Mensagem | null>((location.state as { mensagem?: Mensagem } | null)?.mensagem ?? null);

  const carregar = async () => {
    try {
      const l = await locacaoService.buscarPorId(id);
      const [c, v, contratos, vis, pags, notas] = await Promise.all([
        clienteService.buscarPorId(l.clienteId), veiculoService.buscarPorId(l.veiculoId), contratoService.listar(),
        vistoriaService.listar(), pagamentoService.listar(), notaFiscalService.listar(),
      ]);
      const mo = await modeloService.buscarPorId(v.modeloId);
      setLocacao(l); setCliente(c); setVeiculo(v); setModelo(mo);
      setMarca(await marcaService.buscarPorId(mo.marcaId));
      setContrato(contratos.find((x) => x.locacaoId === id) ?? null);
      setVistorias(vis.filter((x) => x.locacaoId === id));
      setPagamentos(pags.filter((x) => x.locacaoId === id));
      setNota(notas.find((x) => x.locacaoId === id) ?? null);
    } catch {
      setFalhou(true);
    }
  };

  useEffect(() => { carregar(); }, [id]);

  if (falhou) return <Alert type="danger" message="Não foi possível carregar a locação. O JSON Server está rodando?" />;
  if (!locacao) return <p>Carregando...</p>;

  const totalPago = pagamentos.filter((p) => p.status === "PAGO").reduce((soma, p) => soma + p.valor, 0);

  const registrarPagamento = async () => {
    if (novoPagamento.valor <= 0) { setMensagem({ type: "warning", message: "Informe um valor maior que zero." }); return; }
    await pagamentoService.criar({ ...novoPagamento, locacaoId: id });
    setNovoPagamento({ ...pagamentoInicial, data: hoje() });
    setMensagem({ type: "success", message: "Pagamento registrado." });
    carregar();
  };

  const emitirNota = async () => {
    if (locacao.status !== "FINALIZADA") {   // RN05
      setMensagem({ type: "danger", message: "A nota fiscal só pode ser emitida para locações finalizadas." });
      return;
    }
    const notas = await notaFiscalService.listar();
    if (notas.some((n) => n.locacaoId === id)) return;   // no máximo uma nota por locação
    await notaFiscalService.criar({ numero: gerarNumeroNota(notas), serie: "1", dataEmissao: hoje(), valor: locacao.valorTotal, locacaoId: id });
    setMensagem({ type: "success", message: "Nota fiscal emitida." });
    carregar();
  };

  const cancelar = async () => {
    await locacaoService.atualizar(id, { ...locacao, status: "CANCELADA" });
    setConfirmarCancelamento(false);
    setMensagem({ type: "success", message: "Locação cancelada." });
    carregar();
  };

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h2 className="mb-0">Locação {contrato?.numero ?? ""} <span className={`badge bg-${coresStatus[locacao.status]} fs-6`}>{locacao.status}</span></h2>
        <div className="d-flex gap-2">
          {locacao.status === "ABERTA" && <Button label="Registrar devolução" variant="success" onClick={() => navigate(`/locacoes/${id}/devolucao`)} />}
          {locacao.status === "ABERTA" && <Button label="Cancelar locação" variant="danger" onClick={() => setConfirmarCancelamento(true)} />}
          <Button label="Voltar" variant="secondary" onClick={() => navigate("/locacoes")} />
        </div>
      </div>
      {mensagem && <Alert {...mensagem} onClose={() => setMensagem(null)} />}

      <div className="row">
        <div className="col-md-4">
          <Card title="Locação">
            <p className="mb-1">Retirada: {formatarData(locacao.dataRetirada)}</p>
            <p className="mb-1">Devolução prevista: {formatarData(locacao.dataDevolucaoPrevista)}</p>
            <p className="mb-1">Devolução real: {formatarData(locacao.dataDevolucaoReal)}</p>
            <p className="mb-1">Km: {locacao.kmRetirada} → {locacao.kmDevolucao ?? "-"}</p>
            <p className="mb-0 fw-semibold">Valor total: {formatarMoeda(locacao.valorTotal)}</p>
          </Card>
        </div>
        <div className="col-md-4">
          <Card title="Cliente">
            <p className="mb-1">{cliente?.nome}</p>
            <p className="mb-1">CPF: {cliente?.cpf}</p>
            <p className="mb-1">CNH: {cliente?.cnh} (validade {formatarData(cliente?.validadeCnh)})</p>
            <p className="mb-0">{cliente?.telefone}</p>
          </Card>
        </div>
        <div className="col-md-4">
          <Card title="Veículo">
            <p className="mb-1">{marca?.nome} {modelo?.nome}</p>
            <p className="mb-1">Placa: {veiculo?.placa}</p>
            <p className="mb-0">Cor: {veiculo?.cor}</p>
          </Card>
        </div>
      </div>

      <Card title="Contrato">
        {contrato ? <>
          <p className="mb-1">Número: <strong>{contrato.numero}</strong> · emitido em {formatarData(contrato.dataEmissao)}</p>
          <p className="mb-0 text-muted">{contrato.termos}</p>
        </> : <p className="mb-0">Sem contrato.</p>}
      </Card>

      <Card title="Vistorias">
        <Table
          columns={[
            { titulo: "Tipo", valor: (v) => v.tipo },
            { titulo: "Data", valor: (v) => formatarData(v.data) },
            { titulo: "Km", valor: (v) => v.km },
            { titulo: "Combustível", valor: (v) => v.nivelCombustivel },
            { titulo: "Observações", valor: (v) => v.observacoes || "-" },
          ]}
          data={vistorias}
        />
      </Card>

      <Card title={`Pagamentos (pago: ${formatarMoeda(totalPago)} de ${formatarMoeda(locacao.valorTotal)})`}>
        <Table
          columns={[
            { titulo: "Data", valor: (p) => formatarData(p.data) },
            { titulo: "Valor", valor: (p) => formatarMoeda(p.valor) },
            { titulo: "Forma", valor: (p) => formasPagamento.find((f) => f.value === p.forma)?.label ?? p.forma },
            { titulo: "Status", valor: (p) => p.status },
          ]}
          data={pagamentos}
          emptyMessage="Nenhum pagamento registrado."
        />
        {locacao.status !== "CANCELADA" && (
          <div className="row align-items-end">
            <div className="col-md-3">
              <Input label="Data" name="pagData" type="date" value={novoPagamento.data} onChange={(v) => setNovoPagamento({ ...novoPagamento, data: v })} />
            </div>
            <div className="col-md-2">
              <Input label="Valor (R$)" name="pagValor" type="number" value={novoPagamento.valor} onChange={(v) => setNovoPagamento({ ...novoPagamento, valor: Number(v) })} />
            </div>
            <div className="col-md-3">
              <Select label="Forma" name="pagForma" value={novoPagamento.forma} options={formasPagamento}
                onChange={(v) => setNovoPagamento({ ...novoPagamento, forma: (v || "PIX") as FormaPagamento })} />
            </div>
            <div className="col-md-2">
              <Select label="Status" name="pagStatus" value={novoPagamento.status}
                options={[{ value: "PAGO", label: "Pago" }, { value: "PENDENTE", label: "Pendente" }]}
                onChange={(v) => setNovoPagamento({ ...novoPagamento, status: (v || "PAGO") as StatusPagamento })} />
            </div>
            <div className="col-md-2 mb-3">
              <Button label="Adicionar" variant="success" onClick={registrarPagamento} />
            </div>
          </div>
        )}
      </Card>

      <Card title="Nota fiscal">
        {nota ? (
          <p className="mb-0">Nota nº <strong>{nota.numero}</strong>, série {nota.serie}, emitida em {formatarData(nota.dataEmissao)} · {formatarMoeda(nota.valor)}</p>
        ) : (
          <div className="d-flex align-items-center gap-3">
            <Button label="Emitir nota fiscal" disabled={locacao.status !== "FINALIZADA"} onClick={emitirNota} />
            {locacao.status !== "FINALIZADA" && <span className="text-muted">Disponível após a devolução (locação finalizada).</span>}
          </div>
        )}
      </Card>

      <Modal show={confirmarCancelamento} title="Cancelar locação" onClose={() => setConfirmarCancelamento(false)} onConfirm={cancelar}>
        Deseja cancelar esta locação? O veículo volta a ficar disponível.
      </Modal>
    </>
  );
}
