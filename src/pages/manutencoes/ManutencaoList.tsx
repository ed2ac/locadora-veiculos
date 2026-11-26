import { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Alert, type Mensagem } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Modal } from "../../components/Modal";
import { Select } from "../../components/Select";
import { Table } from "../../components/Table";
import type { Manutencao } from "../../models/Manutencao";
import type { Veiculo } from "../../models/Veiculo";
import { formatarData, formatarMoeda } from "../../service/formatacao";
import { manutencaoService } from "../../service/manutencaoService";
import { veiculoService } from "../../service/veiculoService";

// RF05: histórico de manutenções, com filtro por veículo
export function ManutencaoList() {
  const navigate = useNavigate();
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const veiculoFiltro = params.get("veiculo") ?? "";
  const [manutencoes, setManutencoes] = useState<Manutencao[]>([]);
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [paraExcluir, setParaExcluir] = useState<Manutencao | null>(null);
  const [mensagem, setMensagem] = useState<Mensagem | null>((location.state as { mensagem?: Mensagem } | null)?.mensagem ?? null);

  const carregar = () =>
    Promise.all([manutencaoService.listar(), veiculoService.listar()])
      .then(([m, v]) => { setManutencoes(m); setVeiculos(v); })
      .catch(() => setMensagem({ type: "danger", message: "Não foi possível acessar a API. O JSON Server está rodando?" }));

  useEffect(() => { carregar(); }, []);

  const historico = manutencoes
    .filter((m) => !veiculoFiltro || m.veiculoId === veiculoFiltro)
    .sort((a, b) => b.data.localeCompare(a.data));
  const total = historico.reduce((soma, m) => soma + m.valor, 0);

  const excluir = async () => {
    if (!paraExcluir?.id) return;
    await manutencaoService.excluir(paraExcluir.id);
    setMensagem({ type: "success", message: "Manutenção excluída." });
    setParaExcluir(null);
    carregar();
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>Manutenções</h2>
        <Button label="Nova manutenção" onClick={() => navigate(`/manutencoes/novo${veiculoFiltro ? `?veiculo=${veiculoFiltro}` : ""}`)} />
      </div>
      {mensagem && <Alert {...mensagem} onClose={() => setMensagem(null)} />}
      <div className="row">
        <div className="col-md-4">
          <Select label="Veículo" name="filtroVeiculo" value={veiculoFiltro} placeholder="Todos os veículos"
            options={veiculos.map((v) => ({ value: v.id ?? "", label: v.placa }))}
            onChange={(v) => setParams(v ? { veiculo: v } : {})} />
        </div>
      </div>
      <Table
        columns={[
          { titulo: "Data", valor: (m) => formatarData(m.data) },
          { titulo: "Veículo", valor: (m) => veiculos.find((v) => v.id === m.veiculoId)?.placa ?? "-" },
          { titulo: "Descrição", valor: (m) => m.descricao },
          { titulo: "Valor", valor: (m) => formatarMoeda(m.valor) },
        ]}
        data={historico}
        onEdit={(m) => navigate(`/manutencoes/${m.id}`)}
        onDelete={setParaExcluir}
        emptyMessage="Nenhuma manutenção registrada."
      />
      <p className="text-end fw-semibold">Total: {formatarMoeda(total)}</p>
      <Modal show={paraExcluir !== null} title="Excluir manutenção" onClose={() => setParaExcluir(null)} onConfirm={excluir}>
        Deseja excluir a manutenção <strong>{paraExcluir?.descricao}</strong>?
      </Modal>
    </>
  );
}
