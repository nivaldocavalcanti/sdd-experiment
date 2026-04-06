// Feature: advanced-filter-builder, Property 8: Chip Count Equals Clause Count

/**
 * Validates: Requirements 4.1, 4.4
 *
 * Property 8: For any FilterSet with N clauses (including N = 0),
 * the FilterChipBar SHALL render exactly N FilterChip elements.
 */

import React from 'react';
import * as fc from 'fast-check';
import { render, screen } from '@testing-library/react';
import FilterChipBar from './FilterChipBar';
import { FIELD_DEFINITIONS } from './fieldDefinitions';
import type { FilterClause, FilterField, FilterOperator, FilterSet } from './types';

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
      const valueArb = fc.stringMatching(/^[a-z0-9]{1,10}$/);
      const idArb = fc.stringMatching(/^[a-z0-9]{1,8}$/);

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
    clauses: fc.array(arbitraryFilterClause(), { minLength: 0, maxLength: 5 }),
  });

describe('FilterChipBar — Property 8: Chip Count Equals Clause Count', () => {
  it('renders exactly N chips for a FilterSet with N clauses', () => {
    fc.assert(
      fc.property(arbitraryFilterSet(), (filterSet) => {
        const { unmount } = render(
          <FilterChipBar filterSet={filterSet} onRemoveClause={() => {}} />
        );

        const chips = screen.queryAllByRole('button');
        expect(chips).toHaveLength(filterSet.clauses.length);

        unmount();
      }),
      { numRuns: 100 }
    );
  });
});
