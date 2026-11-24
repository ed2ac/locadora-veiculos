import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { categoriaInicial, type Categoria } from "../../models/Categoria";
import { categoriaService } from "../../service/categoriaService";

export function CategoriaForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [categoria, setCategoria] = useState<Categoria>(categoriaInicial);
  const [erros, setErros] = useState<Record<string, string>>({});

  useEffect(() => { if (id) categoriaService.buscarPorId(id).then(setCategoria); }, [id]);

  const salvar = async () => {
    const novos: Record<string, string> = {};
    if (!categoria.nome.trim()) novos.nome = "Informe o nome.";
    if (categoria.valorLocacao <= 0) novos.valorLocacao = "A diária deve ser maior que zero.";
    setErros(novos);
    if (Object.keys(novos).length) return;
    if (id) await categoriaService.atualizar(id, categoria);
    else await categoriaService.criar(categoria);
    navigate("/categorias", { state: { mensagem: { type: "success", message: "Categoria salva." } } });
  };

  return (
    <Card title={id ? "Editar categoria" : "Nova categoria"}
      footer={<div className="d-flex gap-2">
        <Button label="Salvar" onClick={salvar} />
        <Button label="Voltar" variant="secondary" onClick={() => navigate("/categorias")} />
      </div>}>
      <Input label="Nome" name="nome" value={categoria.nome} error={erros.nome}
        onChange={(v) => setCategoria({ ...categoria, nome: v })} />
      <Input label="Valor da diária (R$)" name="valorLocacao" type="number" value={categoria.valorLocacao}
        error={erros.valorLocacao} onChange={(v) => setCategoria({ ...categoria, valorLocacao: Number(v) })} />
    </Card>
  );
}
