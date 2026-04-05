import type { FilterSet, FilterClause, FilterField, FilterOperator } from './types';
import { FIELD_DEFINITIONS } from './fieldDefinitions';

const VALID_FIELDS = new Set<string>(FIELD_DEFINITIONS.map(f => f.name));
const VALID_OPERATORS = new Set<string>(['equals', 'contains', 'range']);

function getFieldDefinition(field: FilterField) {
  return FIELD_DEFINITIONS.find(f => f.name === field);
}

export function validate(obj: unknown): { valid: true; data: FilterSet } | { valid: false; error: string } {
  if (obj === null || typeof obj !== 'object' || Array.isArray(obj)) {
    return { valid: false, error: 'FilterSet must be a non-null object' };
  }

  const record = obj as Record<string, unknown>;

  // Validate logic
  if (record.logic !== 'AND' && record.logic !== 'OR') {
    return { valid: false, error: `Invalid logic value: expected 'AND' or 'OR', got ${JSON.stringify(record.logic)}` };
  }

  // Validate clauses
  if (!Array.isArray(record.clauses)) {
    return { valid: false, error: 'clauses must be an array' };
  }

  for (let i = 0; i < record.clauses.length; i++) {
    const clause = record.clauses[i];
    const clauseResult = validateClause(clause, i);
    if (!clauseResult.valid) {
      return clauseResult;
    }
  }

  return { valid: true, data: obj as FilterSet };
}

function validateClause(clause: unknown, index: number): { valid: true } | { valid: false; error: string } {
  if (clause === null || typeof clause !== 'object' || Array.isArray(clause)) {
    return { valid: false, error: `Clause at index ${index} must be a non-null object` };
  }

  const c = clause as Record<string, unknown>;

  // Validate id
  if (typeof c.id !== 'string') {
    return { valid: false, error: `Clause at index ${index}: id must be a string` };
  }

  // Validate field
  if (typeof c.field !== 'string' || !VALID_FIELDS.has(c.field)) {
    return { valid: false, error: `Clause at index ${index}: unknown field '${c.field}'` };
  }

  // Validate operator
  if (typeof c.operator !== 'string' || !VALID_OPERATORS.has(c.operator)) {
    return { valid: false, error: `Clause at index ${index}: unknown operator '${c.operator}'` };
  }

  const field = c.field as FilterField;
  const operator = c.operator as FilterOperator;

  // Validate operator compatibility with field
  const fieldDef = getFieldDefinition(field);
  if (!fieldDef || !fieldDef.supportedOperators.includes(operator)) {
    return {
      valid: false,
      error: `Clause at index ${index}: operator '${operator}' is not compatible with field '${field}'`,
    };
  }

  // Validate value
  if (typeof c.value !== 'string') {
    return { valid: false, error: `Clause at index ${index}: value must be a string` };
  }

  // Validate valueTo for range operator
  if (operator === 'range') {
    if (typeof c.valueTo !== 'string') {
      return { valid: false, error: `Clause at index ${index}: valueTo must be a string when operator is 'range'` };
    }
  }

  return { valid: true };
}
