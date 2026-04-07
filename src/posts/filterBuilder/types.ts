export type FilterField = 'title' | 'status' | 'published_at' | 'views' | 'average_note';
export type FilterOperator = 'equals' | 'contains' | 'range';

export interface FilterClause {
  id: string;
  field: FilterField;
  operator: FilterOperator;
  value: string;
  valueTo?: string;
}

export interface FilterSet {
  logic: 'AND' | 'OR';
  clauses: FilterClause[];
}

export interface FieldDefinition {
  name: FilterField;
  label: string;
  type: 'text' | 'enum' | 'date' | 'numeric';
  enumValues?: string[];
  supportedOperators: FilterOperator[];
}
