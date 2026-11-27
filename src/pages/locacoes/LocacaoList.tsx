import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Alert, type Mensagem } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Select } from "../../components/Select";
import { Table } from "../../components/Table";
import type { Cliente } from "../../models/Cliente";
import type { Locacao, StatusLocacao } from "../../models/Locacao";
import type { Veiculo } from "../../models/Veiculo";
import { clienteService } from "../../service/clienteService";
import { formatarData, formatarMoeda } from "../../service/formatacao";
import { locacaoService } from "../../service/locacaoService";
import { veiculoService } from "../../service/veiculoService";

export const coresStatus: Record<StatusLocacao, string> = { ABERTA: "primary", FINALIZADA: "success", CANCELADA: "secondary" };

// RF14: listagem com filtro por status e por cliente
export function LocacaoList() {
  const navigate = useNavigate();
  const location = useLocation();
  const [locacoes, setLocacoes] = useState<Locacao[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [status, setStatus] = useState("");
  const [clienteId, setClienteId] = useState("");
  const [mensagem, setMensagem] = useState<Mensagem | null>((location.state as { mensagem?: Mensagem } | null)?.mensagem ?? null);

  useEffect(() => {
    Promise.all([locacaoService.listar(), clienteService.listar(), veiculoService.listar()])
      .then(([l, c, v]) => { setLocacoes(l); setClientes(c); setVeiculos(v); })
      .catch(() => setMensagem({ type: "danger", message: "Não foi possível acessar a API. O JSON Server está rodando?" }));
  }, []);

  const filtradas = locacoes
    .filter((l) => (!status || l.status === status) && (!clienteId || l.clienteId === clienteId))
    .sort((a, b) => b.dataRetirada.localeCompare(a.dataRetirada));

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>Locações</h2>
        <Button label="Nova locação" onClick={() => navigate("/locacoes/novo")} />
      </div>
      {mensagem && <Alert {...mensagem} onClose={() => setMensagem(null)} />}
      <div className="row">
        <div className="col-md-4">
          <Select label="Status" name="filtroStatus" value={status} placeholder="Todos"
            options={[{ value: "ABERTA", label: "Aberta" }, { value: "FINALIZADA", label: "Finalizada" }, { value: "CANCELADA", label: "Cancelada" }]}
            onChange={setStatus} />
        </div>
        <div className="col-md-4">
          <Select label="Cliente" name="filtroCliente" value={clienteId} placeholder="Todos"
            options={clientes.map((c) => ({ value: c.id ?? "", label: c.nome }))} onChange={setClienteId} />
        </div>
      </div>
      <Table
        columns={[
          { titulo: "Cliente", valor: (l) => clientes.find((c) => c.id === l.clienteId)?.nome ?? "-" },
          { titulo: "Veículo", valor: (l) => veiculos.find((v) => v.id === l.veiculoId)?.placa ?? "-" },
          { titulo: "Retirada", valor: (l) => formatarData(l.dataRetirada) },
          { titulo: "Devolução prevista", valor: (l) => formatarData(l.dataDevolucaoPrevista) },
          { titulo: "Valor", valor: (l) => formatarMoeda(l.valorTotal) },
          { titulo: "Status", valor: (l) => <span className={`badge bg-${coresStatus[l.status]}`}>{l.status}</span> },
        ]}
        data={filtradas}
        extraActions={(l) => <Button label="Detalhes" variant="info" size="sm" onClick={() => navigate(`/locacoes/${l.id}`)} />}
        emptyMessage="Nenhuma locação encontrada."
      />
    </>
  );
}
