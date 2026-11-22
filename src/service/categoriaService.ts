import { criarServico } from "./api";
import type { Categoria } from "../models/Categoria";

export const categoriaService = criarServico<Categoria>("/categorias");
