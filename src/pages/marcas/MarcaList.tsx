import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Alert, type Mensagem } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Modal } from "../../components/Modal";
import { Table } from "../../components/Table";
import type { Marca } from "../../models/Marca";
import { marcaService } from "../../service/marcaService";
import { modeloService } from "../../service/modeloService";

export function MarcaList() {
  const navigate = useNavigate();
  const location = useLocation();
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [paraExcluir, setParaExcluir] = useState<Marca | null>(null);
  const [mensagem, setMensagem] = useState<Mensagem | null>((location.state as { mensagem?: Mensagem } | null)?.mensagem ?? null);

  const carregar = () =>
    marcaService.listar().then(setMarcas)
      .catch(() => setMensagem({ type: "danger", message: "Não foi possível acessar a API. O JSON Server está rodando?" }));

  useEffect(() => { carregar(); }, []);

  const excluir = async () => {
    if (!paraExcluir?.id) return;
    // RN06: não exclui marca que tenha modelos
    const modelos = await modeloService.listar();
    if (modelos.some((m) => m.marcaId === paraExcluir.id)) {
      setMensagem({ type: "danger", message: `A marca ${paraExcluir.nome} possui modelos cadastrados e não pode ser excluída.` });
    } else {
      await marcaService.excluir(paraExcluir.id);
      setMensagem({ type: "success", message: "Marca excluída." });
      carregar();
    }
    setParaExcluir(null);
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>Marcas</h2>
        <Button label="Nova marca" onClick={() => navigate("/marcas/novo")} />
      </div>
      {mensagem && <Alert {...mensagem} onClose={() => setMensagem(null)} />}
      <Table
        columns={[{ titulo: "Nome", valor: (m) => m.nome }]}
        data={marcas}
        onEdit={(m) => navigate(`/marcas/${m.id}`)}
        onDelete={setParaExcluir}
      />
      <Modal show={paraExcluir !== null} title="Excluir marca" onClose={() => setParaExcluir(null)} onConfirm={excluir}>
        Deseja excluir a marca <strong>{paraExcluir?.nome}</strong>?
      </Modal>
    </>
  );
}
