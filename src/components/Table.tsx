import type { ReactNode } from "react";
import { Button } from "./Button";

export interface Coluna<T> {
  titulo: string;
  valor: (item: T) => ReactNode;
}

interface TableProps<T extends { id?: string }> {
  columns: Coluna<T>[];
  data: T[];
  onEdit?: (item: T) => void;
  onDelete?: (item: T) => void;
  extraActions?: (item: T) => ReactNode; // botões adicionais por linha (ex.: "Detalhes")
  emptyMessage?: string;
}

// Tabela genérica: serve para qualquer entidade
export function Table<T extends { id?: string }>({ columns, data, onEdit, onDelete, extraActions, emptyMessage = "Nenhum registro." }: TableProps<T>) {
  const temAcoes = Boolean(onEdit || onDelete || extraActions);
  return (
    <div className="table-responsive">
      <table className="table table-striped table-hover align-middle bg-white">
        <thead className="table-light">
          <tr>
            {columns.map((c) => <th key={c.titulo}>{c.titulo}</th>)}
            {temAcoes && <th className="text-end">Ações</th>}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 && (
            <tr><td colSpan={columns.length + 1} className="text-center text-muted">{emptyMessage}</td></tr>
          )}
          {data.map((item) => (
            <tr key={item.id}>
              {columns.map((c) => <td key={c.titulo}>{c.valor(item)}</td>)}
              {temAcoes && (
                <td className="text-end">
                  <div className="d-inline-flex gap-1">
                    {extraActions?.(item)}
                    {onEdit && <Button label="Editar" variant="warning" size="sm" onClick={() => onEdit(item)} />}
                    {onDelete && <Button label="Excluir" variant="danger" size="sm" onClick={() => onDelete(item)} />}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
