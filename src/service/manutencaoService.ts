import { criarServico } from "./api";
import type { Manutencao } from "../models/Manutencao";

export const manutencaoService = criarServico<Manutencao>("/manutencoes");
