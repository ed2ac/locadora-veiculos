import { criarServico } from "./api";
import type { Locacao } from "../models/Locacao";

export const locacaoService = criarServico<Locacao>("/locacoes");
