import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { clienteInicial, type Cliente } from "../../models/Cliente";
import { clienteService } from "../../service/clienteService";

export function ClienteForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [cliente, setCliente] = useState<Cliente>(clienteInicial);
  const [erros, setErros] = useState<Record<string, string>>({});

  useEffect(() => { if (id) clienteService.buscarPorId(id).then(setCliente); }, [id]);

  const campo = (nome: keyof Cliente) => (valor: string) => setCliente({ ...cliente, [nome]: valor });

  const salvar = async () => {
    const novos: Record<string, string> = {};
    if (!cliente.nome.trim()) novos.nome = "Informe o nome.";
    if (!cliente.cpf.trim()) novos.cpf = "Informe o CPF.";
    if (!cliente.cnh.trim()) novos.cnh = "Informe a CNH.";
    if (!cliente.validadeCnh) novos.validadeCnh = "Informe a validade da CNH.";
    // CPF e CNH não podem se repetir
    const outros = (await clienteService.listar()).filter((c) => c.id !== id);
    if (outros.some((c) => c.cpf === cliente.cpf.trim())) novos.cpf = "Já existe um cliente com esse CPF.";
    if (outros.some((c) => c.cnh === cliente.cnh.trim())) novos.cnh = "Já existe um cliente com essa CNH.";
    setErros(novos);
    if (Object.keys(novos).length) return;
    const dados = { ...cliente, cpf: cliente.cpf.trim(), cnh: cliente.cnh.trim() };
    if (id) await clienteService.atualizar(id, dados);
    else await clienteService.criar(dados);
    navigate("/clientes", { state: { mensagem: { type: "success", message: "Cliente salvo." } } });
  };

  return (
    <Card title={id ? "Editar cliente" : "Novo cliente"}
      footer={<div className="d-flex gap-2">
        <Button label="Salvar" onClick={salvar} />
        <Button label="Voltar" variant="secondary" onClick={() => navigate("/clientes")} />
      </div>}>
      <div className="row">
        <div className="col-md-6"><Input label="Nome" name="nome" value={cliente.nome} error={erros.nome} onChange={campo("nome")} /></div>
        <div className="col-md-3"><Input label="CPF" name="cpf" value={cliente.cpf} error={erros.cpf} onChange={campo("cpf")} /></div>
        <div className="col-md-3"><Input label="Telefone" name="telefone" type="tel" value={cliente.telefone} onChange={campo("telefone")} /></div>
        <div className="col-md-3"><Input label="CNH" name="cnh" value={cliente.cnh} error={erros.cnh} onChange={campo("cnh")} /></div>
        <div className="col-md-3"><Input label="Validade da CNH" name="validadeCnh" type="date" value={cliente.validadeCnh} error={erros.validadeCnh} onChange={campo("validadeCnh")} /></div>
        <div className="col-md-6"><Input label="E-mail" name="email" type="email" value={cliente.email} onChange={campo("email")} /></div>
        <div className="col-12"><Input label="Endereço" name="endereco" value={cliente.endereco} onChange={campo("endereco")} /></div>
      </div>
    </Card>
  );
}
