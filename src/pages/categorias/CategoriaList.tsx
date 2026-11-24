import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Alert, type Mensagem } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Modal } from "../../components/Modal";
import { Table } from "../../components/Table";
import type { Categoria } from "../../models/Categoria";
import { categoriaService } from "../../service/categoriaService";
import { formatarMoeda } from "../../service/formatacao";
import { modeloService } from "../../service/modeloService";

export function CategoriaList() {
  const navigate = useNavigate();
  const location = useLocation();
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [paraExcluir, setParaExcluir] = useState<Categoria | null>(null);
  const [mensagem, setMensagem] = useState<Mensagem | null>((location.state as { mensagem?: Mensagem } | null)?.mensagem ?? null);

  const carregar = () =>
    categoriaService.listar().then(setCategorias)
      .catch(() => setMensagem({ type: "danger", message: "Não foi possível acessar a API. O JSON Server está rodando?" }));

  useEffect(() => { carregar(); }, []);

  const excluir = async () => {
    if (!paraExcluir?.id) return;
    const modelos = await modeloService.listar();   // RN06
    if (modelos.some((m) => m.categoriaId === paraExcluir.id)) {
      setMensagem({ type: "danger", message: `A categoria ${paraExcluir.nome} possui modelos e não pode ser excluída.` });
    } else {
      await categoriaService.excluir(paraExcluir.id);
      setMensagem({ type: "success", message: "Categoria excluída." });
      carregar();
    }
    setParaExcluir(null);
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>Categorias</h2>
        <Button label="Nova categoria" onClick={() => navigate("/categorias/novo")} />
      </div>
      {mensagem && <Alert {...mensagem} onClose={() => setMensagem(null)} />}
      <Table
        columns={[
          { titulo: "Nome", valor: (c) => c.nome },
          { titulo: "Diária", valor: (c) => formatarMoeda(c.valorLocacao) },
        ]}
        data={categorias}
        onEdit={(c) => navigate(`/categorias/${c.id}`)}
        onDelete={setParaExcluir}
      />
      <Modal show={paraExcluir !== null} title="Excluir categoria" onClose={() => setParaExcluir(null)} onConfirm={excluir}>
        Deseja excluir a categoria <strong>{paraExcluir?.nome}</strong>?
      </Modal>
    </>
  );
}
