import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import type { Categoria } from "../../models/Categoria";
import type { Marca } from "../../models/Marca";
import { modeloInicial, type Modelo } from "../../models/Modelo";
import { categoriaService } from "../../service/categoriaService";
import { marcaService } from "../../service/marcaService";
import { modeloService } from "../../service/modeloService";

export function ModeloForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [modelo, setModelo] = useState<Modelo>(modeloInicial);
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [erros, setErros] = useState<Record<string, string>>({});

  useEffect(() => {
    marcaService.listar().then(setMarcas);
    categoriaService.listar().then(setCategorias);
    if (id) modeloService.buscarPorId(id).then(setModelo);
  }, [id]);

  const salvar = async () => {
    const novos: Record<string, string> = {};
    if (!modelo.nome.trim()) novos.nome = "Informe o nome.";
    if (!modelo.marcaId) novos.marcaId = "Selecione a marca.";
    if (!modelo.categoriaId) novos.categoriaId = "Selecione a categoria.";
    setErros(novos);
    if (Object.keys(novos).length) return;
    if (id) await modeloService.atualizar(id, modelo);
    else await modeloService.criar(modelo);
    navigate("/modelos", { state: { mensagem: { type: "success", message: "Modelo salvo." } } });
  };

  return (
    <Card title={id ? "Editar modelo" : "Novo modelo"}
      footer={<div className="d-flex gap-2">
        <Button label="Salvar" onClick={salvar} />
        <Button label="Voltar" variant="secondary" onClick={() => navigate("/modelos")} />
      </div>}>
      <Input label="Nome" name="nome" value={modelo.nome} error={erros.nome}
        onChange={(v) => setModelo({ ...modelo, nome: v })} />
      <Input label="Ano" name="ano" type="number" value={modelo.ano}
        onChange={(v) => setModelo({ ...modelo, ano: Number(v) })} />
      <Select label="Marca" name="marcaId" value={modelo.marcaId} error={erros.marcaId}
        options={marcas.map((m) => ({ value: m.id ?? "", label: m.nome }))}
        onChange={(v) => setModelo({ ...modelo, marcaId: v })} />
      <Select label="Categoria" name="categoriaId" value={modelo.categoriaId} error={erros.categoriaId}
        options={categorias.map((c) => ({ value: c.id ?? "", label: c.nome }))}
        onChange={(v) => setModelo({ ...modelo, categoriaId: v })} />
    </Card>
  );
}
