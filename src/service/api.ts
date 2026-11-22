import axios from "axios";

// Endereço do JSON Server (npm run server)
export const api = axios.create({ baseURL: "http://localhost:3001" });

// Operações que todo serviço de entidade oferece
export interface Servico<T> {
  listar: () => Promise<T[]>;
  buscarPorId: (id: string) => Promise<T>;
  criar: (obj: T) => Promise<T>;
  atualizar: (id: string, obj: T) => Promise<T>;
  excluir: (id: string) => Promise<void>;
}

// Cria o serviço de uma coleção do db.json (ex.: "/marcas"), sem repetir o mesmo código em cada entidade
export function criarServico<T>(recurso: string): Servico<T> {
  return {
    listar: async () => (await api.get<T[]>(recurso)).data,
    buscarPorId: async (id) => (await api.get<T>(`${recurso}/${id}`)).data,
    criar: async (obj) => (await api.post<T>(recurso, obj)).data,
    atualizar: async (id, obj) => (await api.put<T>(`${recurso}/${id}`, obj)).data,
    excluir: async (id) => { await api.delete(`${recurso}/${id}`); },
  };
}
