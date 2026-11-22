import { criarServico } from "./api";
import type { Contrato } from "../models/Contrato";

export const contratoService = criarServico<Contrato>("/contratos");
