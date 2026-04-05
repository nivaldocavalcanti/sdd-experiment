// Feature: advanced-filter-builder, Property 5: Schema-Invalid Objects Rejected

import * as fc from 'fast-check';
import { validate } from './FilterValidator';
import type { FilterClause, FilterField, FilterOperator, FilterSet } from './types';
import { FIELD_DEFINITIONS } from './fieldDefinitions';

// ---------------------------------------------------------------------------
// Shared arbitraries for valid structures
// ---------------------------------------------------------------------------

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

const arbitraryFilterSet = (): fc.Arbitrary<FilterSet> =>
  fc.record<FilterSet>({
    logic: fc.constantFrom<'AND' | 'OR'>('AND', 'OR'),
    clauses: fc.array(arbitraryFilterClause(), { minLength: 1, maxLength: 5 }),
  });

// ---------------------------------------------------------------------------
// Corruption helpers
// ---------------------------------------------------------------------------

/** Returns a value that is NOT a valid 'AND' | 'OR' string */
const invalidLogicArb = fc.oneof(
  fc.constant(null),
  fc.constant(42),
  fc.constant('XOR'),
  fc.constant(''),
  fc.constant(undefined),
);

/** Returns a value that is NOT an array */
const invalidClausesArb = fc.oneof(
  fc.constant(null),
  fc.constant('not-an-array'),
  fc.constant(123),
);

/** Returns a value that is NOT a non-empty string (for id / value) */
const invalidStringArb = fc.oneof(
  fc.constant(null),
  fc.constant(42),
  fc.constant(true),
);

/** Returns a field name that is NOT a valid FilterField */
const invalidFieldArb = fc.constant('unknown_field');

/** Returns an operator that is NOT a valid FilterOperator */
const invalidOperatorArb = fc.constant('unknown_op');

// ---------------------------------------------------------------------------
// Corruption strategies
// ---------------------------------------------------------------------------

type CorruptedFilterSet = Omit<FilterSet, 'logic' | 'clauses'> & {
  logic?: unknown;
  clauses?: unknown;
};

type CorruptedClause = Partial<Record<keyof FilterClause, unknown>>;

/**
 * Produces an arbitrary object that looks like a FilterSet but has exactly
 * one required field corrupted or removed.
 */
const arbitraryCorruptedFilterSet = (): fc.Arbitrary<unknown> =>
  fc.oneof(
    // 1. Corrupt logic
    fc.tuple(arbitraryFilterSet(), invalidLogicArb).map(([fs, badLogic]) => ({
      ...fs,
      logic: badLogic,
    })),

    // 2. Remove logic entirely
    arbitraryFilterSet().map(({ logic: _removed, ...rest }) => rest),

    // 3. Corrupt clauses
    fc.tuple(arbitraryFilterSet(), invalidClausesArb).map(([fs, badClauses]) => ({
      ...fs,
      clauses: badClauses,
    })),

    // 4. Remove clauses entirely
    arbitraryFilterSet().map(({ clauses: _removed, ...rest }) => rest),

    // 5. Corrupt id in a random clause
    arbitraryFilterSet().chain((fs) =>
      fc.tuple(
        fc.integer({ min: 0, max: fs.clauses.length - 1 }),
        invalidStringArb,
      ).map(([idx, badId]) => {
        const clauses = fs.clauses.map((c, i) =>
          i === idx ? { ...c, id: badId } : c
        );
        return { ...fs, clauses };
      })
    ),

    // 6. Remove id from a random clause
    arbitraryFilterSet().chain((fs) =>
      fc.integer({ min: 0, max: fs.clauses.length - 1 }).map((idx) => {
        const clauses = fs.clauses.map((c, i) => {
          if (i !== idx) return c;
          const { id: _removed, ...rest } = c;
          return rest as CorruptedClause;
        });
        return { ...fs, clauses };
      })
    ),

    // 7. Corrupt field in a random clause
    arbitraryFilterSet().chain((fs) =>
      fc.integer({ min: 0, max: fs.clauses.length - 1 }).map((idx) => {
        const clauses = fs.clauses.map((c, i) =>
          i === idx ? { ...c, field: 'unknown_field' } : c
        );
        return { ...fs, clauses };
      })
    ),

    // 8. Corrupt operator in a random clause
    arbitraryFilterSet().chain((fs) =>
      fc.integer({ min: 0, max: fs.clauses.length - 1 }).map((idx) => {
        const clauses = fs.clauses.map((c, i) =>
          i === idx ? { ...c, operator: 'unknown_op' } : c
        );
        return { ...fs, clauses };
      })
    ),

    // 9. Corrupt value in a random clause
    arbitraryFilterSet().chain((fs) =>
      fc.tuple(
        fc.integer({ min: 0, max: fs.clauses.length - 1 }),
        invalidStringArb,
      ).map(([idx, badValue]) => {
        const clauses = fs.clauses.map((c, i) =>
          i === idx ? { ...c, value: badValue } : c
        );
        return { ...fs, clauses };
      })
    ),

    // 10. Remove valueTo from a range clause (build a FilterSet that has at least one range clause)
    fc.record<FilterSet>({
      logic: fc.constantFrom<'AND' | 'OR'>('AND', 'OR'),
      clauses: fc.array(
        fc.constantFrom<FilterField>('published_at', 'views', 'average_note').chain((field) =>
          fc.record<FilterClause>({
            id: fc.string({ minLength: 1, maxLength: 10 }),
            field: fc.constant(field),
            operator: fc.constant<FilterOperator>('range'),
            value: fc.string({ minLength: 1, maxLength: 20 }),
            valueTo: fc.string({ minLength: 1, maxLength: 20 }),
          })
        ),
        { minLength: 1, maxLength: 3 }
      ),
    }).map((fs) => {
      // Remove valueTo from the first clause
      const clauses = fs.clauses.map((c, i) => {
        if (i !== 0) return c;
        const { valueTo: _removed, ...rest } = c;
        return rest as CorruptedClause;
      });
      return { ...fs, clauses };
    }),
  );

// ---------------------------------------------------------------------------
// Property 5 test
// ---------------------------------------------------------------------------

/**
 * Validates: Requirements 10.4, 11.1, 11.2
 *
 * Property 5: For any object that does not conform to the FilterSet schema,
 * FilterValidator.validate SHALL return { valid: false }.
 */
describe('FilterValidator — Property 5: Schema-Invalid Objects Rejected', () => {
  it('returns { valid: false } for any FilterSet with a corrupted or missing required field', () => {
    fc.assert(
      fc.property(arbitraryCorruptedFilterSet(), (corrupted) => {
        const result = validate(corrupted);
        expect(result.valid).toBe(false);
      }),
      { numRuns: 100 }
    );
  });
});
