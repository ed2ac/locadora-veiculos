export type StatusLocacao = "ABERTA" | "FINALIZADA" | "CANCELADA";

// cor do badge de cada status (classes do Bootstrap)
export const coresStatus: Record<StatusLocacao, string> = { ABERTA: "primary", FINALIZADA: "success", CANCELADA: "secondary" };

export interface Locacao {
  id?: string;
  dataRetirada: string;          // AAAA-MM-DDTHH:mm
  dataDevolucaoPrevista: string;
  dataDevolucaoReal?: string;
  kmRetirada: number;
  kmDevolucao?: number;
  valorTotal: number;
  status: StatusLocacao;
  clienteId: string;
  veiculoId: string;
}

export const locacaoInicial: Locacao = {
  dataRetirada: "",
  dataDevolucaoPrevista: "",
  kmRetirada: 0,
  valorTotal: 0,
  status: "ABERTA",
  clienteId: "",
  veiculoId: "",
};

// Número de diárias: cada 24 h (ou fração) conta uma diária; no mínimo 1.
export function calcularDiarias(inicio: string, fim: string): number {
  const horas = (new Date(fim).getTime() - new Date(inicio).getTime()) / 3_600_000;
  return Math.max(1, Math.ceil(horas / 24));
}

// RF08: nº de diárias × valor da diária da categoria
export function calcularValorLocacao(inicio: string, fim: string, valorDiaria: number): number {
  return calcularDiarias(inicio, fim) * valorDiaria;
}
