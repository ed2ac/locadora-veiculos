import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { marcaInicial, type Marca } from "../../models/Marca";
import { marcaService } from "../../service/marcaService";

export function MarcaForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [marca, setMarca] = useState<Marca>(marcaInicial);
  const [erros, setErros] = useState<Record<string, string>>({});

  useEffect(() => { if (id) marcaService.buscarPorId(id).then(setMarca); }, [id]);

  const salvar = async () => {
    if (!marca.nome.trim()) { setErros({ nome: "Informe o nome." }); return; }
    if (id) await marcaService.atualizar(id, marca);
    else await marcaService.criar(marca);
    navigate("/marcas", { state: { mensagem: { type: "success", message: "Marca salva." } } });
  };

  return (
    <Card title={id ? "Editar marca" : "Nova marca"}
      footer={<div className="d-flex gap-2">
        <Button label="Salvar" onClick={salvar} />
        <Button label="Voltar" variant="secondary" onClick={() => navigate("/marcas")} />
      </div>}>
      <Input label="Nome" name="nome" value={marca.nome} error={erros.nome}
        onChange={(v) => setMarca({ ...marca, nome: v })} />
    </Card>
  );
}
