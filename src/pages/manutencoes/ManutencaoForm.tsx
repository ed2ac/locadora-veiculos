import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { TextArea } from "../../components/TextArea";
import { manutencaoInicial, type Manutencao } from "../../models/Manutencao";
import type { Veiculo } from "../../models/Veiculo";
import { manutencaoService } from "../../service/manutencaoService";
import { veiculoService } from "../../service/veiculoService";

export function ManutencaoForm() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [manutencao, setManutencao] = useState<Manutencao>({ ...manutencaoInicial, veiculoId: params.get("veiculo") ?? "" });
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [erros, setErros] = useState<Record<string, string>>({});

  useEffect(() => {
    veiculoService.listar().then(setVeiculos);
    if (id) manutencaoService.buscarPorId(id).then(setManutencao);
  }, [id]);

  const salvar = async () => {
    const novos: Record<string, string> = {};
    if (!manutencao.veiculoId) novos.veiculoId = "Selecione o veículo.";
    if (!manutencao.data) novos.data = "Informe a data.";
    if (!manutencao.descricao.trim()) novos.descricao = "Descreva a manutenção.";
    setErros(novos);
    if (Object.keys(novos).length) return;
    if (id) await manutencaoService.atualizar(id, manutencao);
    else await manutencaoService.criar(manutencao);
    navigate(`/manutencoes?veiculo=${manutencao.veiculoId}`, { state: { mensagem: { type: "success", message: "Manutenção salva." } } });
  };

  return (
    <Card title={id ? "Editar manutenção" : "Nova manutenção"}
      footer={<div className="d-flex gap-2">
        <Button label="Salvar" onClick={salvar} />
        <Button label="Voltar" variant="secondary" onClick={() => navigate("/manutencoes")} />
      </div>}>
      <Select label="Veículo" name="veiculoId" value={manutencao.veiculoId} error={erros.veiculoId}
        options={veiculos.map((v) => ({ value: v.id ?? "", label: v.placa }))}
        onChange={(v) => setManutencao({ ...manutencao, veiculoId: v })} />
      <div className="row">
        <div className="col-md-6">
          <Input label="Data" name="data" type="date" value={manutencao.data} error={erros.data}
            onChange={(v) => setManutencao({ ...manutencao, data: v })} />
        </div>
        <div className="col-md-6">
          <Input label="Valor (R$)" name="valor" type="number" value={manutencao.valor}
            onChange={(v) => setManutencao({ ...manutencao, valor: Number(v) })} />
        </div>
      </div>
      <TextArea label="Descrição" name="descricao" value={manutencao.descricao}
        onChange={(v) => setManutencao({ ...manutencao, descricao: v })} />
      {erros.descricao && <div className="text-danger small mb-2">{erros.descricao}</div>}
    </Card>
  );
}
