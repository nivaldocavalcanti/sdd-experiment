import {
    FilterConfiguration,
    FilterGroup,
    FilterClause,
    isFilterGroup,
} from './types';

export const getFilterFunction = (config: FilterConfiguration) => {
    return (item: any) => evaluateGroup(config.root, item);
};

const evaluateGroup = (group: FilterGroup, item: any): boolean => {
    if (group.children.length === 0) return true;

    if (group.logic === 'AND') {
        return group.children.every(child =>
            isFilterGroup(child)
                ? evaluateGroup(child, item)
                : evaluateClause(child, item)
        );
    } else {
        return group.children.some(child =>
            isFilterGroup(child)
                ? evaluateGroup(child, item)
                : evaluateClause(child, item)
        );
    }
};

const evaluateClause = (clause: FilterClause, item: any): boolean => {
    const value = item[clause.field];
    switch (clause.operator) {
        case 'equals':
            return value === clause.value;
        case 'contains':
            return (
                value &&
                String(value)
                    .toLowerCase()
                    .includes(String(clause.value).toLowerCase())
            );
        case 'greater_than':
            return value > clause.value;
        case 'less_than':
            return value < clause.value;
        case 'range':
            if (Array.isArray(clause.value) && clause.value.length === 2) {
                const itemValue =
                    clause.field === 'published_at'
                        ? new Date(value).getTime()
                        : value;
                const min =
                    clause.field === 'published_at'
                        ? new Date(clause.value[0]).getTime()
                        : clause.value[0];
                const max =
                    clause.field === 'published_at'
                        ? new Date(clause.value[1]).getTime()
                        : clause.value[1];
                return itemValue >= min && itemValue <= max;
            }
            return true;
        default:
            return true;
    }
};
