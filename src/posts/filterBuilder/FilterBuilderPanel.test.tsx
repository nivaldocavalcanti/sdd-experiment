/**
 * Unit tests for FilterBuilderPanel and FilterClauseRow
 * Requirements: 2.6, 2.7, 2.9
 */

import React from 'react';
import { describe, it, expect, jest } from '@jest/globals';
import { render, screen, fireEvent, within } from '@testing-library/react';
import FilterBuilderPanel from './FilterBuilderPanel';
import type { FilterSet } from './types';

// ── Helpers ──────────────────────────────────────────────────────────────────

const EMPTY_FILTER_SET: FilterSet = { logic: 'AND', clauses: [] };

function makeFilterSet(overrides?: Partial<FilterSet>): FilterSet {
  return { ...EMPTY_FILTER_SET, ...overrides };
}

function renderPanel(
  filterSet: FilterSet = EMPTY_FILTER_SET,
  onChange = jest.fn(),
  onApply = jest.fn(),
  onSave = jest.fn()
) {
  const utils = render(
    <FilterBuilderPanel
      filterSet={filterSet}
      onChange={onChange}
      onApply={onApply}
      onSave={onSave}
    />
  );
  return { ...utils, onChange, onApply, onSave };
}

// ── Tests ────────────────────────────────────────────────────────────────────

describe('FilterBuilderPanel — Add clause (Requirement 2.9)', () => {
  it('calls onChange with one new clause when "Add clause" is clicked', () => {
    const onChange = jest.fn();
    renderPanel(EMPTY_FILTER_SET, onChange);

    fireEvent.click(screen.getByRole('button', { name: /add clause/i }));

    expect(onChange).toHaveBeenCalledTimes(1);
    const updated: FilterSet = onChange.mock.calls[0][0] as FilterSet;
    expect(updated.clauses).toHaveLength(1);
  });

  it('appends a second clause when "Add clause" is clicked with one existing clause', () => {
    const onChange = jest.fn();
    // Start with one clause already present
    const fs: FilterSet = {
      logic: 'AND',
      clauses: [{ id: 'existing', field: 'title', operator: 'equals', value: 'foo' }],
    };
    renderPanel(fs, onChange);

    fireEvent.click(screen.getByRole('button', { name: /add clause/i }));

    const updated: FilterSet = onChange.mock.calls[0][0] as FilterSet;
    expect(updated.clauses).toHaveLength(2);
    expect(updated.clauses[0].id).toBe('existing');
  });

  it('new clause defaults to first field and its first operator', () => {
    const onChange = jest.fn();
    renderPanel(EMPTY_FILTER_SET, onChange);

    fireEvent.click(screen.getByRole('button', { name: /add clause/i }));

    const updated: FilterSet = onChange.mock.calls[0][0] as FilterSet;
    const newClause = updated.clauses[0];
    expect(newClause.field).toBe('title');
    expect(newClause.operator).toBe('equals');
    expect(newClause.value).toBe('');
  });
});

describe('FilterBuilderPanel — range operator shows two inputs (Requirement 2.6, 2.7)', () => {
  it('shows a single value input for "equals" operator', () => {
    const fs: FilterSet = {
      logic: 'AND',
      clauses: [{ id: 'c1', field: 'views', operator: 'equals', value: '' }],
    };
    renderPanel(fs);

    expect(screen.getByRole('textbox', { name: /value/i })).toBeTruthy();
    expect(screen.queryByRole('textbox', { name: /from/i })).toBeNull();
    expect(screen.queryByRole('textbox', { name: /to/i })).toBeNull();
  });

  it('shows "from" and "to" inputs when operator is "range"', () => {
    const fs: FilterSet = {
      logic: 'AND',
      clauses: [{ id: 'c1', field: 'views', operator: 'range', value: '10', valueTo: '100' }],
    };
    renderPanel(fs);

    // spinbutton because type="number"
    const fromInput = screen.getByRole('spinbutton', { name: /from/i });
    const toInput = screen.getByRole('spinbutton', { name: /to/i });
    expect(fromInput).toBeTruthy();
    expect(toInput).toBeTruthy();
    expect(screen.queryByRole('spinbutton', { name: /value/i })).toBeNull();
  });
});

describe('FilterBuilderPanel — field change resets operator (Requirement 2.6)', () => {
  it('resets operator to first compatible operator when field changes', () => {
    const onChange = jest.fn();
    const fs: FilterSet = {
      logic: 'AND',
      clauses: [{ id: 'c1', field: 'title', operator: 'contains', value: 'foo' }],
    };
    renderPanel(fs, onChange);

    // Change field from "title" to "views" (numeric — supports equals, range)
    const fieldSelect = screen.getByRole('combobox', { name: /field/i });
    fireEvent.change(fieldSelect, { target: { value: 'views' } });

    const updated: FilterSet = onChange.mock.calls[0][0] as FilterSet;
    expect(updated.clauses[0].field).toBe('views');
    // First operator for numeric is 'equals'
    expect(updated.clauses[0].operator).toBe('equals');
    expect(updated.clauses[0].value).toBe('');
  });

  it('only shows operators compatible with the selected field', () => {
    const fs: FilterSet = {
      logic: 'AND',
      clauses: [{ id: 'c1', field: 'status', operator: 'equals', value: 'draft' }],
    };
    renderPanel(fs);

    // status only supports 'equals' — 'contains' and 'range' should not be present
    const operatorSelect = screen.getByRole('combobox', { name: /operator/i });
    expect(within(operatorSelect.closest('.MuiFormControl-root')!).queryByText('contains')).toBeNull();
    expect(within(operatorSelect.closest('.MuiFormControl-root')!).queryByText('range')).toBeNull();
  });
});

describe('FilterBuilderPanel — logic operator toggle (Requirement 3.1, 3.2)', () => {
  it('renders AND and OR toggle buttons', () => {
    renderPanel();
    expect(screen.getByRole('button', { name: /^AND$/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /^OR$/i })).toBeTruthy();
  });

  it('calls onChange with updated logic when OR is selected', () => {
    const onChange = jest.fn();
    renderPanel(makeFilterSet({ logic: 'AND' }), onChange);

    fireEvent.click(screen.getByRole('button', { name: /^OR$/i }));

    const updated: FilterSet = onChange.mock.calls[0][0] as FilterSet;
    expect(updated.logic).toBe('OR');
  });
});

describe('FilterBuilderPanel — Apply and Save buttons (Requirement 5.2, 7.1)', () => {
  it('calls onApply when Apply button is clicked', () => {
    const onApply = jest.fn();
    renderPanel(EMPTY_FILTER_SET, jest.fn(), onApply);
    fireEvent.click(screen.getByRole('button', { name: /apply filters/i }));
    expect(onApply).toHaveBeenCalledTimes(1);
  });

  it('calls onSave when Save filter button is clicked', () => {
    const onSave = jest.fn();
    renderPanel(EMPTY_FILTER_SET, jest.fn(), jest.fn(), onSave);
    fireEvent.click(screen.getByRole('button', { name: /save filter/i }));
    expect(onSave).toHaveBeenCalledTimes(1);
  });
});
