import { criarServico } from "./api";
import type { Marca } from "../models/Marca";

export const marcaService = criarServico<Marca>("/marcas");
