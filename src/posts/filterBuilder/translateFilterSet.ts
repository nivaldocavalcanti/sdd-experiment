import type { FilterClause, FilterSet } from './types';

function translateClause(clause: FilterClause): Record<string, unknown> {
  const { field, operator, value, valueTo } = clause;

  switch (operator) {
    case 'equals':
      return { [field]: value };
    case 'contains':
      return { [`${field}_q`]: value };
    case 'range':
      return { [`${field}_gte`]: value, [`${field}_lte`]: valueTo };
    default:
      return {};
  }
}

export function translateFilterSet(fs: FilterSet): Record<string, unknown> {
  const clauseParams = fs.clauses.map(translateClause);

  if (fs.logic === 'AND') {
    return Object.assign({}, ...clauseParams);
  }

  // OR
  return { or: clauseParams };
}
