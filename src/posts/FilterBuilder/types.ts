export type FilterOperator = 'equals' | 'contains' | 'range' | 'greater_than' | 'less_than';

export type FilterField = 'status' | 'published_at' | 'title' | 'views';

export interface FilterClause {
    id: string;
    field: FilterField;
    operator: FilterOperator;
    value: any;
}

export type LogicalOperator = 'AND' | 'OR';

export interface FilterGroup {
    id: string;
    logic: LogicalOperator;
    children: (FilterClause | FilterGroup)[];
}

export interface FilterConfiguration {
    name?: string;
    root: FilterGroup;
}

export const isFilterGroup = (
    item: FilterClause | FilterGroup
): item is FilterGroup => {
    return (item as FilterGroup).logic !== undefined;
};
