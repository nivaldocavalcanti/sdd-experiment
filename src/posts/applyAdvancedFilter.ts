import get from 'lodash/get.js';
import { AdvancedFilterState, FilterClause } from './types';
import { RaRecord } from 'react-admin';

export const applyAdvancedFilter = (item: RaRecord, state: AdvancedFilterState) => {
    const { logic, clauses } = state;

    if (!clauses || clauses.length === 0) return true;

    const results = clauses.map(clause => evaluateClause(item, clause));

    if (logic === 'AND') {
        return results.every(res => res === true);
    } else {
        return results.some(res => res === true);
    }
};

const evaluateClause = (item: RaRecord, clause: FilterClause) => {
    const value = get(item, clause.field);
    const target = clause.value;

    if (value === undefined || value === null) return false;

    switch (clause.operator) {
        case 'equals':
            if (typeof value === 'string') {
                return value.toLowerCase() === String(target).toLowerCase();
            }
            if (typeof value === 'number') {
                return Number(value) === Number(target);
            }
            if (value instanceof Date || (typeof value === 'string' && !isNaN(Date.parse(value)))) {
                 return new Date(value).toDateString() === new Date(target).toDateString();
            }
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
            return false;
    }
};
