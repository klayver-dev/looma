import type { PageSize } from "@/types/pagination";

export type ColumnType = "text" | "number" | "option" | "date";

/** O que o filtro e a ordem precisam saber de uma coluna. */
export interface TableField {
  /** Nome do campo no contrato, usado em `sort` e em `condition`. */
  id: string;
  label: string;
  type: ColumnType;
  /** Valores possíveis de uma coluna do tipo `option`. */
  options?: readonly { value: string; label: string }[];
  /** Exemplo de valor, como "Em horas". */
  placeholder?: string;
  /** Por quanto multiplicar o número digitado. Horas viram segundos com 3600. */
  scale?: number;
}

export interface TableCondition {
  field: string;
  operator: string;
  value: string;
}

export interface TableState {
  /** Campo da ordem, com `-` na frente quando é do maior para o menor. */
  sort: string | null;
  page: number;
  pageSize: PageSize;
  conditions: TableCondition[];
  match: "all" | "any";
}

/** A parte da tabela que vai na requisição, com os nomes do contrato. */
export interface TableQuery {
  sort?: string[];
  page: number;
  pageSize: PageSize;
  condition?: string[];
  match?: "all" | "any";
}
