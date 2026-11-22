export interface NotaFiscal {
  id?: string;
  numero: string;
  serie: string;
  dataEmissao: string;
  valor: number;
  locacaoId: string;
}

export const notaFiscalInicial: NotaFiscal = { numero: "", serie: "1", dataEmissao: "", valor: 0, locacaoId: "" };

export function gerarNumeroNota(existentes: NotaFiscal[]): string {
  const proxima = Math.max(0, ...existentes.map((n) => Number(n.numero) || 0)) + 1;
  return String(proxima).padStart(6, "0");
}
