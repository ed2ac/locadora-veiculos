export interface Cliente {
  id?: string;
  nome: string;
  cpf: string;
  cnh: string;
  validadeCnh: string; // AAAA-MM-DD
  telefone: string;
  email: string;
  endereco: string;
}

export const clienteInicial: Cliente = {
  nome: "", cpf: "", cnh: "", validadeCnh: "", telefone: "", email: "", endereco: "",
};

// RN03: a CNH precisa estar válida na data da retirada
export function cnhVencida(cliente: Cliente, naData: string): boolean {
  return cliente.validadeCnh < naData.slice(0, 10);
}
