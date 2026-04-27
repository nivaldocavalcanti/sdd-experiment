import get from 'lodash/get.js';
import { AdvancedFilterState, FilterClause } from './types';

export const applyAdvancedFilter = (item: any, state: AdvancedFilterState) => {
    const { logic, clauses } = state;

    if (!clauses || clauses.length === 0) return true;

    const results = clauses.map(clause => evaluateClause(item, clause));

    if (logic === 'AND') {
        return results.every(res => res === true);
    } else {
        return results.some(res => res === true);
    }
};

const evaluateClause = (item: any, clause: FilterClause) => {
    const value = get(item, clause.field);
    const target = clause.value;

    switch (clause.operator) {
        case 'equals':
            return value === target;
        case 'contains':
            return String(value).toLowerCase().includes(String(target).toLowerCase());
        case 'starts_with':
            return String(value).toLowerCase().startsWith(String(target).toLowerCase());
        case 'greater_than':
            return Number(value) > Number(target);
        case 'less_than':
            return Number(value) < Number(target);
        case 'before':
            return new Date(value) < new Date(target);
        case 'after':
            return new Date(value) > new Date(target);
        default:
            return true;
    }
};
