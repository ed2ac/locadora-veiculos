export interface Contrato {
  id?: string;
  numero: string;
  dataEmissao: string;
  termos: string;
  locacaoId: string;
}

export const contratoInicial: Contrato = { numero: "", dataEmissao: "", termos: "", locacaoId: "" };

// Número único no formato CT-AAAA-0001, a partir dos contratos já existentes
export function gerarNumeroContrato(existentes: Contrato[], ano: number): string {
  const sequencias = existentes.map((c) => Number(c.numero.split("-")[2]) || 0);
  const proxima = Math.max(0, ...sequencias) + 1;
  return `CT-${ano}-${String(proxima).padStart(4, "0")}`;
}
