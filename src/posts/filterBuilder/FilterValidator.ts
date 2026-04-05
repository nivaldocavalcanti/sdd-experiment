import type { FilterSet } from './types';

export type ValidationResult =
  | { valid: true; data: FilterSet }
  | { valid: false; error: string };

/**
 * Validates an unknown object against the FilterSet schema.
 * Full implementation in Task 3.1 — this is a stub that performs basic checks.
 */
export function validate(obj: unknown): ValidationResult {
  if (obj === null || typeof obj !== 'object') {
    return { valid: false, error: 'Expected an object' };
  }

  const candidate = obj as Record<string, unknown>;

  if (candidate.logic !== 'AND' && candidate.logic !== 'OR') {
    return { valid: false, error: 'Invalid or missing logic field' };
  }

  if (!Array.isArray(candidate.clauses)) {
    return { valid: false, error: 'clauses must be an array' };
  }

  return { valid: true, data: candidate as unknown as FilterSet };
}
