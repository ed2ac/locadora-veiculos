import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Alert, type Mensagem } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Modal } from "../../components/Modal";
import { Table } from "../../components/Table";
import type { Locacao } from "../../models/Locacao";
import type { Manutencao } from "../../models/Manutencao";
import type { Marca } from "../../models/Marca";
import type { Modelo } from "../../models/Modelo";
import { situacaoVeiculo, type SituacaoVeiculo, type Veiculo } from "../../models/Veiculo";
import { hoje } from "../../service/formatacao";
import { locacaoService } from "../../service/locacaoService";
import { manutencaoService } from "../../service/manutencaoService";
import { marcaService } from "../../service/marcaService";
import { modeloService } from "../../service/modeloService";
import { veiculoService } from "../../service/veiculoService";

const badges: Record<SituacaoVeiculo, { cor: string; texto: string }> = {
  DISPONIVEL: { cor: "success", texto: "Disponível" },
  LOCADO: { cor: "primary", texto: "Locado" },
  MANUTENCAO: { cor: "warning", texto: "Em manutenção" },
};

export function VeiculoList() {
  const navigate = useNavigate();
  const location = useLocation();
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [locacoes, setLocacoes] = useState<Locacao[]>([]);
  const [manutencoes, setManutencoes] = useState<Manutencao[]>([]);
  const [paraExcluir, setParaExcluir] = useState<Veiculo | null>(null);
  const [mensagem, setMensagem] = useState<Mensagem | null>((location.state as { mensagem?: Mensagem } | null)?.mensagem ?? null);

  const carregar = () =>
    Promise.all([veiculoService.listar(), modeloService.listar(), marcaService.listar(), locacaoService.listar(), manutencaoService.listar()])
      .then(([v, mo, ma, lo, mn]) => { setVeiculos(v); setModelos(mo); setMarcas(ma); setLocacoes(lo); setManutencoes(mn); })
      .catch(() => setMensagem({ type: "danger", message: "Não foi possível acessar a API. O JSON Server está rodando?" }));

  useEffect(() => { carregar(); }, []);

  const nomeModelo = (v: Veiculo) => {
    const modelo = modelos.find((m) => m.id === v.modeloId);
    const marca = marcas.find((m) => m.id === modelo?.marcaId);
    return modelo ? `${marca?.nome ?? ""} ${modelo.nome}` : "-";
  };

  const excluir = async () => {
    if (!paraExcluir?.id) return;
    // RN06: veículo com locações ou manutenções não pode ser excluído
    const temDependentes = locacoes.some((l) => l.veiculoId === paraExcluir.id) || manutencoes.some((m) => m.veiculoId === paraExcluir.id);
    if (temDependentes) {
      setMensagem({ type: "danger", message: `O veículo ${paraExcluir.placa} possui locações ou manutenções e não pode ser excluído.` });
    } else {
      await veiculoService.excluir(paraExcluir.id);
      setMensagem({ type: "success", message: "Veículo excluído." });
      carregar();
    }
    setParaExcluir(null);
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>Veículos</h2>
        <Button label="Novo veículo" onClick={() => navigate("/veiculos/novo")} />
      </div>
      {mensagem && <Alert {...mensagem} onClose={() => setMensagem(null)} />}
      <Table
        columns={[
          { titulo: "Placa", valor: (v) => v.placa },
          { titulo: "Modelo", valor: nomeModelo },
          { titulo: "Cor", valor: (v) => v.cor },
          { titulo: "Ano", valor: (v) => v.anoFabricacao },
          { titulo: "Km", valor: (v) => v.kmRodado.toLocaleString("pt-BR") },
          {
            titulo: "Situação", valor: (v) => {
              const b = badges[situacaoVeiculo(v, locacoes, manutencoes, hoje())];
              return <span className={`badge bg-${b.cor}`}>{b.texto}</span>;
            },
          },
        ]}
        data={veiculos}
        extraActions={(v) => <Button label="Manutenções" variant="outline-secondary" size="sm" onClick={() => navigate(`/manutencoes?veiculo=${v.id}`)} />}
        onEdit={(v) => navigate(`/veiculos/${v.id}`)}
        onDelete={setParaExcluir}
      />
      <Modal show={paraExcluir !== null} title="Excluir veículo" onClose={() => setParaExcluir(null)} onConfirm={excluir}>
        Deseja excluir o veículo <strong>{paraExcluir?.placa}</strong>?
      </Modal>
    </>
  );
}
