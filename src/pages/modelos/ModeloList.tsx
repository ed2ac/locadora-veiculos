import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Alert, type Mensagem } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Modal } from "../../components/Modal";
import { Table } from "../../components/Table";
import type { Categoria } from "../../models/Categoria";
import type { Marca } from "../../models/Marca";
import type { Modelo } from "../../models/Modelo";
import { categoriaService } from "../../service/categoriaService";
import { marcaService } from "../../service/marcaService";
import { modeloService } from "../../service/modeloService";
import { veiculoService } from "../../service/veiculoService";

export function ModeloList() {
  const navigate = useNavigate();
  const location = useLocation();
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [paraExcluir, setParaExcluir] = useState<Modelo | null>(null);
  const [mensagem, setMensagem] = useState<Mensagem | null>((location.state as { mensagem?: Mensagem } | null)?.mensagem ?? null);

  const carregar = () =>
    Promise.all([modeloService.listar(), marcaService.listar(), categoriaService.listar()])
      .then(([mo, ma, ca]) => { setModelos(mo); setMarcas(ma); setCategorias(ca); })
      .catch(() => setMensagem({ type: "danger", message: "Não foi possível acessar a API. O JSON Server está rodando?" }));

  useEffect(() => { carregar(); }, []);

  const excluir = async () => {
    if (!paraExcluir?.id) return;
    const veiculos = await veiculoService.listar();   // RN06
    if (veiculos.some((v) => v.modeloId === paraExcluir.id)) {
      setMensagem({ type: "danger", message: `O modelo ${paraExcluir.nome} possui veículos e não pode ser excluído.` });
    } else {
      await modeloService.excluir(paraExcluir.id);
      setMensagem({ type: "success", message: "Modelo excluído." });
      carregar();
    }
    setParaExcluir(null);
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>Modelos</h2>
        <Button label="Novo modelo" onClick={() => navigate("/modelos/novo")} />
      </div>
      {mensagem && <Alert {...mensagem} onClose={() => setMensagem(null)} />}
      <Table
        columns={[
          { titulo: "Modelo", valor: (m) => m.nome },
          { titulo: "Ano", valor: (m) => m.ano },
          { titulo: "Marca", valor: (m) => marcas.find((x) => x.id === m.marcaId)?.nome ?? "-" },
          { titulo: "Categoria", valor: (m) => categorias.find((x) => x.id === m.categoriaId)?.nome ?? "-" },
        ]}
        data={modelos}
        onEdit={(m) => navigate(`/modelos/${m.id}`)}
        onDelete={setParaExcluir}
      />
      <Modal show={paraExcluir !== null} title="Excluir modelo" onClose={() => setParaExcluir(null)} onConfirm={excluir}>
        Deseja excluir o modelo <strong>{paraExcluir?.nome}</strong>?
      </Modal>
    </>
  );
}
