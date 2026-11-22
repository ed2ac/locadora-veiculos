// Funções de exibição usadas pelas telas
export const formatarMoeda = (valor: number): string =>
  valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const formatarData = (data?: string): string => {
  if (!data) return "-";
  const [dia, hora] = data.split("T");
  const [a, m, d] = dia.split("-");
  return hora ? `${d}/${m}/${a} ${hora.slice(0, 5)}` : `${d}/${m}/${a}`;
};

// data de hoje no fuso local, no formato AAAA-MM-DD
export const hoje = (): string => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
