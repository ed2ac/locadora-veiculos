import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Alert, type Mensagem } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Modal } from "../../components/Modal";
import { Table } from "../../components/Table";
import { cnhVencida, type Cliente } from "../../models/Cliente";
import { clienteService } from "../../service/clienteService";
import { formatarData, hoje } from "../../service/formatacao";
import { locacaoService } from "../../service/locacaoService";

export function ClienteList() {
  const navigate = useNavigate();
  const location = useLocation();
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [paraExcluir, setParaExcluir] = useState<Cliente | null>(null);
  const [mensagem, setMensagem] = useState<Mensagem | null>((location.state as { mensagem?: Mensagem } | null)?.mensagem ?? null);

  const carregar = () =>
    clienteService.listar().then(setClientes)
      .catch(() => setMensagem({ type: "danger", message: "Não foi possível acessar a API. O JSON Server está rodando?" }));

  useEffect(() => { carregar(); }, []);

  const excluir = async () => {
    if (!paraExcluir?.id) return;
    const locacoes = await locacaoService.listar();   // RN06
    if (locacoes.some((l) => l.clienteId === paraExcluir.id)) {
      setMensagem({ type: "danger", message: `O cliente ${paraExcluir.nome} possui locações e não pode ser excluído.` });
    } else {
      await clienteService.excluir(paraExcluir.id);
      setMensagem({ type: "success", message: "Cliente excluído." });
      carregar();
    }
    setParaExcluir(null);
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>Clientes</h2>
        <Button label="Novo cliente" onClick={() => navigate("/clientes/novo")} />
      </div>
      {mensagem && <Alert {...mensagem} onClose={() => setMensagem(null)} />}
      <Table
        columns={[
          { titulo: "Nome", valor: (c) => c.nome },
          { titulo: "CPF", valor: (c) => c.cpf },
          { titulo: "Telefone", valor: (c) => c.telefone },
          {
            titulo: "Validade da CNH", valor: (c) => cnhVencida(c, hoje())
              ? <span className="text-danger fw-semibold">{formatarData(c.validadeCnh)} (vencida)</span>
              : formatarData(c.validadeCnh),
          },
        ]}
        data={clientes}
        onEdit={(c) => navigate(`/clientes/${c.id}`)}
        onDelete={setParaExcluir}
      />
      <Modal show={paraExcluir !== null} title="Excluir cliente" onClose={() => setParaExcluir(null)} onConfirm={excluir}>
        Deseja excluir o cliente <strong>{paraExcluir?.nome}</strong>?
      </Modal>
    </>
  );
}
