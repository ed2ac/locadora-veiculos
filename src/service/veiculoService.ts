import { criarServico } from "./api";
import type { Veiculo } from "../models/Veiculo";

export const veiculoService = criarServico<Veiculo>("/veiculos");
