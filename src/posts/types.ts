export type FilterOperator =
    | 'contains'
    | 'equals'
    | 'starts_with'
    | 'greater_than'
    | 'less_than'
    | 'before'
    | 'after';

export interface FilterClause {
    id: string;
    field: string;
    operator: FilterOperator;
    value: any;
}

export type LogicalLogic = 'AND' | 'OR';

export interface AdvancedFilterState {
    logic: LogicalLogic;
    clauses: FilterClause[];
}

export interface NamedFilter extends AdvancedFilterState {
    name: string;
}
