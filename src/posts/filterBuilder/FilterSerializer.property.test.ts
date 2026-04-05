// Feature: advanced-filter-builder, Property 1: Serialization Round Trip
// Feature: advanced-filter-builder, Property 7: URL Encoding Round Trip

import * as fc from 'fast-check';
import { serialize, deserialize, encodeToUrl, decodeFromUrl } from './FilterSerializer';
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
 * Builds a fast-check arbitrary for a valid FilterSet.
 */
const arbitraryFilterSet = (): fc.Arbitrary<FilterSet> =>
  fc.record<FilterSet>({
    logic: fc.constantFrom<'AND' | 'OR'>('AND', 'OR'),
    clauses: fc.array(arbitraryFilterClause(), { minLength: 0, maxLength: 5 }),
  });

/**
 * Validates: Requirements 10.1, 10.2, 10.3
 *
 * Property 1: For any valid FilterSet, serialize then deserialize produces
 * a FilterSet deeply equal to the original.
 */
describe('FilterSerializer — Property 1: Serialization Round Trip', () => {
  it('deserialize(serialize(fs)) deep-equals fs for arbitrary valid FilterSets', () => {
    fc.assert(
      fc.property(arbitraryFilterSet(), (fs) => {
        const serialized = serialize(fs);
        const deserialized = deserialize(serialized);
        expect(deserialized).toEqual(fs);
      }),
      { numRuns: 100 }
    );
  });
});

/**
 * Validates: Requirements 8.1, 8.3, 9.1
 *
 * Property 7: For any valid FilterSet, encoding to a URL parameter and then
 * decoding that parameter produces a FilterSet deeply equal to the original.
 */
describe('FilterSerializer — Property 7: URL Encoding Round Trip', () => {
  it('decodeFromUrl(encodeToUrl(fs)) deep-equals fs for arbitrary valid FilterSets', () => {
    fc.assert(
      fc.property(arbitraryFilterSet(), (fs) => {
        const encoded = encodeToUrl(fs);
        const decoded = decodeFromUrl(encoded);
        expect(decoded).toEqual(fs);
      }),
      { numRuns: 100 }
    );
  });
});
