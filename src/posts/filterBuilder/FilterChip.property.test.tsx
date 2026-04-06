// Feature: advanced-filter-builder, Property 6: Chip Summary Contains Field, Operator, and Value

/**
 * Validates: Requirements 4.2
 *
 * Property 6: For any FilterClause, the human-readable summary rendered inside
 * its FilterChip SHALL contain the field name, the operator name, and all value(s)
 * associated with the clause (both value and valueTo for range clauses).
 */

import React from 'react';
import * as fc from 'fast-check';
import { render, screen } from '@testing-library/react';
import FilterChip from './FilterChip';
import { FIELD_DEFINITIONS } from './fieldDefinitions';
import type { FilterClause, FilterField, FilterOperator } from './types';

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
      // Use simple alphanumeric strings to avoid regex/display issues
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

describe('FilterChip — Property 6: Chip Summary Contains Field, Operator, and Value', () => {
  it('rendered chip text contains field label, operator, and all values for arbitrary clauses', () => {
    fc.assert(
      fc.property(arbitraryFilterClause(), (clause) => {
        const { unmount } = render(
          <FilterChip clause={clause} onRemove={() => {}} />
        );

        const fieldDef = FIELD_DEFINITIONS.find((f) => f.name === clause.field)!;
        const chipText = screen.getByRole('button').textContent ?? '';

        // Field label must appear
        expect(chipText).toContain(fieldDef.label);

        // Primary value must appear
        expect(chipText).toContain(clause.value);

        // For range, valueTo must also appear
        if (clause.operator === 'range' && clause.valueTo) {
          expect(chipText).toContain(clause.valueTo);
        }

        // Operator name must appear in some form
        if (clause.operator === 'equals') {
          expect(chipText).toContain('=');
        } else if (clause.operator === 'contains') {
          expect(chipText).toContain('contains');
        } else if (clause.operator === 'range') {
          expect(chipText).toContain('from');
          expect(chipText).toContain('to');
        }

        unmount();
      }),
      { numRuns: 100 }
    );
  });
});
