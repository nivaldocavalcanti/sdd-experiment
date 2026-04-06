/**
 * Unit tests for useFilterState hook
 * Requirements: 9.1, 9.2, 9.3, 5.1, 5.2, 6.3, 7.2, 7.3, 8.1, 8.2, 11.1, 11.2, 11.3, 11.4
 */

import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { renderHook, act } from '@testing-library/react';
import { useFilterState } from './useFilterState';
import { encodeToUrl, serialize } from './FilterSerializer';
import type { FilterSet } from './types';

// ── Mocks ────────────────────────────────────────────────────────────────────

const mockSetFilters = jest.fn();
const mockNotify = jest.fn();

jest.mock('react-admin', () => ({
  useListContext: () => ({ setFilters: mockSetFilters }),
  useNotify: () => mockNotify,
}));

// ── Helpers ──────────────────────────────────────────────────────────────────

const VALID_FS: FilterSet = {
  logic: 'AND',
  clauses: [{ id: 'c1', field: 'title', operator: 'equals', value: 'hello' }],
};

const VALID_FS_2: FilterSet = {
  logic: 'OR',
  clauses: [
    { id: 'c2', field: 'views', operator: 'range', value: '10', valueTo: '100' },
  ],
};

function setUrlParam(encoded: string) {
  Object.defineProperty(window, 'location', {
    writable: true,
    value: { ...window.location, search: `?filters=${encoded}`, pathname: '/', hash: '' },
  });
}

function clearUrlParam() {
  Object.defineProperty(window, 'location', {
    writable: true,
    value: { ...window.location, search: '', pathname: '/', hash: '' },
  });
}

// ── Setup / Teardown ─────────────────────────────────────────────────────────

beforeEach(() => {
  jest.clearAllMocks();
  localStorage.clear();
  clearUrlParam();
});

// ── Tests ────────────────────────────────────────────────────────────────────

describe('useFilterState — mount behaviour', () => {
  it('starts with empty FilterSet when no URL param and no localStorage', () => {
    const { result } = renderHook(() => useFilterState());
    expect(result.current.filterSet).toEqual({ logic: 'AND', clauses: [] });
  });

  it('restores FilterSet from URL param on mount (Requirement 9.1)', () => {
    setUrlParam(encodeToUrl(VALID_FS));
    const { result } = renderHook(() => useFilterState());
    expect(result.current.filterSet).toEqual(VALID_FS);
  });

  it('restores FilterSet from localStorage when no URL param (Requirement 9.2)', () => {
    localStorage.setItem('advanced-filter-builder:saved', serialize(VALID_FS));
    const { result } = renderHook(() => useFilterState());
    expect(result.current.filterSet).toEqual(VALID_FS);
  });

  it('URL param takes precedence over localStorage (Requirement 9.3)', () => {
    localStorage.setItem('advanced-filter-builder:saved', serialize(VALID_FS));
    setUrlParam(encodeToUrl(VALID_FS_2));
    const { result } = renderHook(() => useFilterState());
    expect(result.current.filterSet).toEqual(VALID_FS_2);
  });

  it('discards invalid localStorage state and notifies (Requirement 11.1)', () => {
    localStorage.setItem('advanced-filter-builder:saved', JSON.stringify({ bad: true }));
    renderHook(() => useFilterState());
    expect(mockNotify).toHaveBeenCalledWith(
      'Saved filter was invalid and has been discarded',
      expect.objectContaining({ type: 'warning' })
    );
  });

  it('ignores URL param that is not valid JSON — no notification (Requirement 11.4)', () => {
    setUrlParam('not-valid-json!!!');
    renderHook(() => useFilterState());
    expect(mockNotify).not.toHaveBeenCalled();
  });

  it('ignores URL param with valid JSON but invalid schema and notifies (Requirement 11.2)', () => {
    // Valid JSON but not a valid FilterSet
    const badEncoded = encodeURIComponent(JSON.stringify({ logic: 'MAYBE', clauses: [] }));
    setUrlParam(badEncoded);
    renderHook(() => useFilterState());
    expect(mockNotify).toHaveBeenCalledWith(
      'Invalid filter in URL — it has been ignored',
      expect.objectContaining({ type: 'warning' })
    );
  });
});

describe('useFilterState — applyFilters', () => {
  it('calls setFilters with translated params (Requirement 5.1)', () => {
    const { result } = renderHook(() => useFilterState());
    act(() => { result.current.updateFilterSet(VALID_FS); });
    act(() => { result.current.applyFilters(); });
    expect(mockSetFilters).toHaveBeenCalledWith(
      { title: 'hello' },
      {},
      { debounce: false }
    );
  });

  it('writes encoded FilterSet to URL param (Requirement 8.1, 8.2)', () => {
    const replaceStateSpy = jest.spyOn(window.history, 'replaceState');
    const { result } = renderHook(() => useFilterState());
    act(() => { result.current.updateFilterSet(VALID_FS); });
    act(() => { result.current.applyFilters(); });
    expect(replaceStateSpy).toHaveBeenCalled();
    const calledUrl: string = replaceStateSpy.mock.calls[0][2] as string;
    expect(calledUrl).toContain('filters=');
    replaceStateSpy.mockRestore();
  });
});

describe('useFilterState — saveFilters', () => {
  it('writes serialized FilterSet to localStorage (Requirement 7.2)', () => {
    const { result } = renderHook(() => useFilterState());
    act(() => { result.current.updateFilterSet(VALID_FS); });
    act(() => { result.current.saveFilters(); });
    const stored = localStorage.getItem('advanced-filter-builder:saved');
    expect(stored).not.toBeNull();
    expect(JSON.parse(stored!)).toEqual(VALID_FS);
  });

  it('shows success notification after saving (Requirement 7.3)', () => {
    const { result } = renderHook(() => useFilterState());
    act(() => { result.current.updateFilterSet(VALID_FS); });
    act(() => { result.current.saveFilters(); });
    expect(mockNotify).toHaveBeenCalledWith(
      'Filter saved',
      expect.objectContaining({ type: 'success' })
    );
  });
});

describe('useFilterState — removeClause', () => {
  it('removes the clause and re-applies remaining filters (Requirement 4.3)', () => {
    const fs: FilterSet = {
      logic: 'AND',
      clauses: [
        { id: 'c1', field: 'title', operator: 'equals', value: 'foo' },
        { id: 'c2', field: 'views', operator: 'equals', value: '5' },
      ],
    };
    const { result } = renderHook(() => useFilterState());
    act(() => { result.current.updateFilterSet(fs); });
    act(() => { result.current.removeClause('c1'); });
    expect(result.current.filterSet.clauses).toHaveLength(1);
    expect(result.current.filterSet.clauses[0].id).toBe('c2');
    expect(mockSetFilters).toHaveBeenCalledWith(
      { views: '5' },
      {},
      { debounce: false }
    );
  });
});

describe('useFilterState — localStorage unavailable (Requirement 11.3)', () => {
  it('shows persistent info notification when localStorage throws SecurityError', () => {
    const getItemSpy = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('SecurityError', 'SecurityError');
    });
    renderHook(() => useFilterState());
    expect(mockNotify).toHaveBeenCalledWith(
      'Filter persistence is disabled',
      expect.objectContaining({ type: 'info' })
    );
    getItemSpy.mockRestore();
  });
});
