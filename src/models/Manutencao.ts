export interface Manutencao {
  id?: string;
  data: string; // AAAA-MM-DD
  descricao: string;
  valor: number;
  veiculoId: string;
}

export const manutencaoInicial: Manutencao = { data: "", descricao: "", valor: 0, veiculoId: "" };
