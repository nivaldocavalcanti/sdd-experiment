import get from 'lodash/get.js';

export interface FilterClause {
    field: string;
    operator: 'equals' | 'contains' | 'range';
    value: any;
}

export interface AdvancedFilterState {
    logic: 'AND' | 'OR';
    clauses: FilterClause[];
}

export const applyAdvancedFilters = (data: any[], filter: AdvancedFilterState) => {
    if (!filter || !filter.clauses || filter.clauses.length === 0) {
        return data;
    }

    return data.filter(item => {
        const results = filter.clauses.map(clause => {
            const val = get(item, clause.field);
            
            switch (clause.operator) {
                case 'equals':
                    return val == clause.value;
                case 'contains':
                    return String(val).toLowerCase().includes(String(clause.value).toLowerCase());
                case 'range':
                    if (Array.isArray(clause.value)) {
                        const [min, max] = clause.value;
                        return val >= min && val <= max;
                    }
                    return true;
                default:
                    return true;
            }
        });

        if (filter.logic === 'OR') {
            return results.some(r => r);
        }
        return results.every(r => r);
    });
};
