import { criarServico } from "./api";
import type { Pagamento } from "../models/Pagamento";

export const pagamentoService = criarServico<Pagamento>("/pagamentos");
