import { criarServico } from "./api";
import type { Modelo } from "../models/Modelo";

export const modeloService = criarServico<Modelo>("/modelos");
