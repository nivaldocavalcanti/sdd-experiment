// Feature: advanced-filter-builder, Property 3: AND Translation Produces Merged Flat Object
// Feature: advanced-filter-builder, Property 4: OR Translation Produces or Array
// Feature: advanced-filter-builder, Property 2: Operator Compatibility Invariant

import * as fc from 'fast-check';
import { translateFilterSet } from './translateFilterSet';
import type { FilterClause, FilterField, FilterOperator, FilterSet } from './types';
import { FIELD_DEFINITIONS } from './fieldDefinitions';

/**
 * Builds a fast-check arbitrary for a valid FilterClause.
 * Operator is always compatible with the field type, and range clauses always have valueTo.
 */
const arbitraryFilterClause = (): fc.Arbitrary<FilterClause> => {
  const fieldArb = fc.constantFrom<FilterField>(
    'title',
    'status',
    'published_at',
    'views',
    'average_note'
  );

  return fieldArb.chain((field) => {
    const fieldDef = FIELD_DEFINITIONS.find((f) => f.name === field)!;
    const operatorArb = fc.constantFrom<FilterOperator>(
      ...(fieldDef.supportedOperators as FilterOperator[])
    );

    return operatorArb.chain((operator) => {
      const valueArb = fc.string({ minLength: 1, maxLength: 20 });
      const idArb = fc.string({ minLength: 1, maxLength: 10 });

      if (operator === 'range') {
        return fc.record<FilterClause>({
          id: idArb,
          field: fc.constant(field),
          operator: fc.constant(operator),
          value: valueArb,
          valueTo: valueArb,
        });
      }

      return fc.record<FilterClause>({
        id: idArb,
        field: fc.constant(field),
        operator: fc.constant(operator),
        value: valueArb,
      });
    });
  });
};

/**
 * Builds a fast-check arbitrary for a valid FilterSet with logic: 'AND' and at least one clause.
 */
const arbitraryAndFilterSet = (): fc.Arbitrary<FilterSet> =>
  fc.record<FilterSet>({
    logic: fc.constant('AND'),
    clauses: fc.array(arbitraryFilterClause(), { minLength: 1, maxLength: 5 }),
  });

/**
 * Returns all expected keys for a given clause's translated params.
 */
function expectedClauseKeys(clause: FilterClause): string[] {
  const { field, operator } = clause;
  switch (operator) {
    case 'equals':
      return [field];
    case 'contains':
      return [`${field}_q`];
    case 'range':
      return [`${field}_gte`, `${field}_lte`];
    default:
      return [];
  }
}

/**
 * Validates: Requirements 5.3, 5.4, 5.5, 5.6
 *
 * Property 3: For any FilterSet with logic 'AND' and one or more clauses,
 * translateFilterSet returns a single flat object whose keys are the union of
 * all individual clause parameter keys, with no `or` array present.
 */
describe('translateFilterSet — Property 3: AND Translation Produces Merged Flat Object', () => {
  it('result is a flat object with all clause keys and no or key for arbitrary AND FilterSets', () => {
    fc.assert(
      fc.property(arbitraryAndFilterSet(), (fs) => {
        const result = translateFilterSet(fs);

        // Must not have an 'or' key
        expect(result).not.toHaveProperty('or');

        // Must contain all expected keys from every clause
        const allExpectedKeys = fs.clauses.flatMap(expectedClauseKeys);
        for (const key of allExpectedKeys) {
          expect(result).toHaveProperty(key);
        }

        // Result must be a plain object (flat, not nested)
        expect(typeof result).toBe('object');
        expect(Array.isArray(result)).toBe(false);
      }),
      { numRuns: 100 }
    );
  });
});

/**
 * Builds a fast-check arbitrary for a valid FilterSet with logic: 'OR' and at least 2 clauses.
 */
const arbitraryOrFilterSet = (): fc.Arbitrary<FilterSet> =>
  fc.record<FilterSet>({
    logic: fc.constant('OR'),
    clauses: fc.array(arbitraryFilterClause(), { minLength: 2, maxLength: 5 }),
  });

/**
 * Validates: Requirements 5.7
 *
 * Property 4: For any FilterSet with logic 'OR' and two or more clauses,
 * translateFilterSet returns an object containing an `or` array whose length
 * equals the number of clauses.
 */
describe('translateFilterSet — Property 4: OR Translation Produces or Array', () => {
  it('result has an or array whose length equals the number of clauses for arbitrary OR FilterSets', () => {
    fc.assert(
      fc.property(arbitraryOrFilterSet(), (fs) => {
        const result = translateFilterSet(fs);

        // Must have an 'or' key
        expect(result).toHaveProperty('or');

        // The 'or' value must be an array
        const orArray = result['or'];
        expect(Array.isArray(orArray)).toBe(true);

        // Length must equal the number of clauses
        expect((orArray as unknown[]).length).toBe(fs.clauses.length);
      }),
      { numRuns: 100 }
    );
  });
});

/**
 * Validates: Requirements 2.3, 2.4, 2.5, 2.6
 *
 * Property 2: For any FilterClause with a valid field value, the operator
 * SHALL be in the allowed set for that field's data type per FIELD_DEFINITIONS.
 */
describe('translateFilterSet — Property 2: Operator Compatibility Invariant', () => {
  it('operator is always in the allowed set for the clause field type', () => {
    fc.assert(
      fc.property(arbitraryFilterClause(), (clause) => {
        const fieldDef = FIELD_DEFINITIONS.find((f) => f.name === clause.field);

        // The field must exist in FIELD_DEFINITIONS
        expect(fieldDef).toBeDefined();

        // The operator must be in the supported operators for this field
        expect(fieldDef!.supportedOperators).toContain(clause.operator);
      }),
      { numRuns: 100 }
    );
  });
});
