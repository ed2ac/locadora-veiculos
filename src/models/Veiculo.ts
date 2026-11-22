import type { Locacao } from "./Locacao";
import type { Manutencao } from "./Manutencao";

export type SituacaoVeiculo = "DISPONIVEL" | "LOCADO" | "MANUTENCAO";

export interface Veiculo {
  id?: string;
  chassi: string;
  placa: string;
  anoFabricacao: number;
  cor: string;
  kmRodado: number;
  modeloId: string;
}

export const veiculoInicial: Veiculo = {
  chassi: "", placa: "", anoFabricacao: new Date().getFullYear(), cor: "", kmRodado: 0, modeloId: "",
};

// RF16: locado se tem locação em aberto; em manutenção se tem manutenção hoje ou agendada.
export function situacaoVeiculo(veiculo: Veiculo, locacoes: Locacao[], manutencoes: Manutencao[], hoje: string): SituacaoVeiculo {
  if (locacoes.some((l) => l.veiculoId === veiculo.id && l.status === "ABERTA")) return "LOCADO";
  if (manutencoes.some((m) => m.veiculoId === veiculo.id && m.data >= hoje)) return "MANUTENCAO";
  return "DISPONIVEL";
}
