import { criarServico } from "./api";
import type { NotaFiscal } from "../models/NotaFiscal";

export const notaFiscalService = criarServico<NotaFiscal>("/notasFiscais");
