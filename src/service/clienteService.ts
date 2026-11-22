import { criarServico } from "./api";
import type { Cliente } from "../models/Cliente";

export const clienteService = criarServico<Cliente>("/clientes");
