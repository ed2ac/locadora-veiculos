import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import type { Marca } from "../../models/Marca";
import type { Modelo } from "../../models/Modelo";
import { veiculoInicial, type Veiculo } from "../../models/Veiculo";
import { marcaService } from "../../service/marcaService";
import { modeloService } from "../../service/modeloService";
import { veiculoService } from "../../service/veiculoService";

export function VeiculoForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [veiculo, setVeiculo] = useState<Veiculo>(veiculoInicial);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [erros, setErros] = useState<Record<string, string>>({});

  useEffect(() => {
    modeloService.listar().then(setModelos);
    marcaService.listar().then(setMarcas);
    if (id) veiculoService.buscarPorId(id).then(setVeiculo);
  }, [id]);

  const salvar = async () => {
    const novos: Record<string, string> = {};
    const placa = veiculo.placa.trim().toUpperCase();
    const chassi = veiculo.chassi.trim().toUpperCase();
    if (!placa) novos.placa = "Informe a placa.";
    if (!chassi) novos.chassi = "Informe o chassi.";
    if (!veiculo.modeloId) novos.modeloId = "Selecione o modelo.";
    // placa e chassi não podem se repetir (ignorando o próprio veículo na edição)
    const outros = (await veiculoService.listar()).filter((v) => v.id !== id);
    if (outros.some((v) => v.placa.toUpperCase() === placa)) novos.placa = "Já existe um veículo com essa placa.";
    if (outros.some((v) => v.chassi.toUpperCase() === chassi)) novos.chassi = "Já existe um veículo com esse chassi.";
    setErros(novos);
    if (Object.keys(novos).length) return;
    const dados = { ...veiculo, placa, chassi };
    if (id) await veiculoService.atualizar(id, dados);
    else await veiculoService.criar(dados);
    navigate("/veiculos", { state: { mensagem: { type: "success", message: "Veículo salvo." } } });
  };

  const opcoesModelo = modelos.map((m) => ({
    value: m.id ?? "", label: `${marcas.find((x) => x.id === m.marcaId)?.nome ?? ""} ${m.nome} (${m.ano})`,
  }));

  return (
    <Card title={id ? "Editar veículo" : "Novo veículo"}
      footer={<div className="d-flex gap-2">
        <Button label="Salvar" onClick={salvar} />
        <Button label="Voltar" variant="secondary" onClick={() => navigate("/veiculos")} />
      </div>}>
      <div className="row">
        <div className="col-md-6">
          <Select label="Modelo" name="modeloId" value={veiculo.modeloId} options={opcoesModelo} error={erros.modeloId}
            onChange={(v) => setVeiculo({ ...veiculo, modeloId: v })} />
        </div>
        <div className="col-md-3">
          <Input label="Placa" name="placa" value={veiculo.placa} error={erros.placa}
            onChange={(v) => setVeiculo({ ...veiculo, placa: v })} />
        </div>
        <div className="col-md-3">
          <Input label="Cor" name="cor" value={veiculo.cor} onChange={(v) => setVeiculo({ ...veiculo, cor: v })} />
        </div>
        <div className="col-md-6">
          <Input label="Chassi" name="chassi" value={veiculo.chassi} error={erros.chassi}
            onChange={(v) => setVeiculo({ ...veiculo, chassi: v })} />
        </div>
        <div className="col-md-3">
          <Input label="Ano de fabricação" name="anoFabricacao" type="number" value={veiculo.anoFabricacao}
            onChange={(v) => setVeiculo({ ...veiculo, anoFabricacao: Number(v) })} />
        </div>
        <div className="col-md-3">
          <Input label="Km rodado" name="kmRodado" type="number" value={veiculo.kmRodado}
            onChange={(v) => setVeiculo({ ...veiculo, kmRodado: Number(v) })} />
        </div>
      </div>
    </Card>
  );
}
