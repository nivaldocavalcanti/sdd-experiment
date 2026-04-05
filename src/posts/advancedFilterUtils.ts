import get from 'lodash/get.js';

export type LogicalOperator = 'AND' | 'OR';

export interface FilterClause {
    id: string;
    field: string;
    operator: 'equals' | 'contains' | 'range' | 'not_equals';
    value: any;
}

export interface FilterGroup {
    id: string;
    operator: LogicalOperator;
    children: (FilterClause | FilterGroup)[];
}

export const evaluateAdvancedFilter = (record: any, filter: FilterGroup): boolean => {
    if (filter.operator === 'AND') {
        return filter.children.every(child => evaluateChild(record, child));
    } else {
        return filter.children.some(child => evaluateChild(record, child));
    }
};

const evaluateChild = (record: any, child: FilterClause | FilterGroup): boolean => {
    if ('operator' in child && 'children' in child) {
        return evaluateAdvancedFilter(record, child);
    }
    
    const clause = child as FilterClause;
    const { field, operator, value } = clause;
    const recordValue = get(record, field);

    if (value === undefined || value === null || value === '') {
        return true; // Ignore empty filters
    }

    switch (operator) {
        case 'equals':
            return recordValue == value;
        case 'not_equals':
            return recordValue != value;
        case 'contains':
            return String(recordValue)
                .toLowerCase()
                .includes(String(value).toLowerCase());
        case 'range':
            if (!Array.isArray(value) || value.length !== 2) return true;
            const [start, end] = value;
            if (start && recordValue < start) return false;
            if (end && recordValue > end) return false;
            return true;
        default:
            return true;
    }
};
