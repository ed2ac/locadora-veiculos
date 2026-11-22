import { criarServico } from "./api";
import type { Vistoria } from "../models/Vistoria";

export const vistoriaService = criarServico<Vistoria>("/vistorias");
