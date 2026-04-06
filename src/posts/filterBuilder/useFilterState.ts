import { useState, useEffect, useCallback } from 'react';
import { useListContext, useNotify } from 'react-admin';
import type { FilterSet } from './types';
import { serialize, encodeToUrl, decodeFromUrl } from './FilterSerializer';
import { validate } from './FilterValidator';
import { translateFilterSet } from './translateFilterSet';

const STORAGE_KEY = 'advanced-filter-builder:saved';
const URL_PARAM = 'filters';

const EMPTY_FILTER_SET: FilterSet = { logic: 'AND', clauses: [] };

export interface UseFilterStateReturn {
  filterSet: FilterSet;
  panelOpen: boolean;
  setPanelOpen: (open: boolean) => void;
  updateFilterSet: (fs: FilterSet) => void;
  applyFilters: () => void;
  saveFilters: () => void;
  removeClause: (id: string) => void;
}

/** Attempt to read from localStorage; returns null on SecurityError or missing key. */
function readFromStorage(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

/** Attempt to write to localStorage; returns false on SecurityError. */
function writeToStorage(value: string): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, value);
    return true;
  } catch {
    return false;
  }
}

/** Check whether localStorage is accessible at all. */
function isStorageAvailable(): boolean {
  try {
    const probe = '__probe__';
    localStorage.setItem(probe, probe);
    localStorage.removeItem(probe);
    return true;
  } catch {
    return false;
  }
}

/** Read the `filters` URL query param from the current location. */
function readUrlParam(): string | null {
  const params = new URLSearchParams(window.location.search);
  return params.get(URL_PARAM);
}

/** Write the `filters` URL query param without triggering navigation. */
function writeUrlParam(encoded: string): void {
  const params = new URLSearchParams(window.location.search);
  params.set(URL_PARAM, encoded);
  const newUrl = `${window.location.pathname}?${params.toString()}${window.location.hash}`;
  window.history.replaceState(null, '', newUrl);
}

export function useFilterState(): UseFilterStateReturn {
  const { setFilters } = useListContext();
  const notify = useNotify();

  const [storageAvailable] = useState(() => isStorageAvailable());
  const [filterSet, setFilterSet] = useState<FilterSet>(() => {
    // Priority 1: URL param (Requirement 9.1, 9.3)
    const urlRaw = readUrlParam();
    if (urlRaw !== null) {
      try {
        const fs = decodeFromUrl(urlRaw);
        return fs;
      } catch {
        // Invalid JSON or schema — silently ignore per Requirement 11.4 / 11.2
        // (notification will fire in useEffect to avoid calling hooks during init)
      }
    }

    // Priority 2: localStorage (Requirement 9.2)
    if (storageAvailable) {
      const stored = readFromStorage();
      if (stored !== null) {
        const result = validate(tryParseJson(stored));
        if (result.valid) {
          return result.data;
        }
        // Invalid stored state — will notify in useEffect
      }
    }

    return EMPTY_FILTER_SET;
  });

  const [panelOpen, setPanelOpen] = useState(false);

  // Fire side-effect notifications after mount (Requirement 11.1, 11.2, 11.3)
  useEffect(() => {
    if (!storageAvailable) {
      // Requirement 11.3
      notify('Filter persistence is disabled', { type: 'info', autoHideDuration: undefined });
      return;
    }

    const urlRaw = readUrlParam();
    if (urlRaw !== null) {
      try {
        decodeFromUrl(urlRaw);
      } catch {
        // Requirement 11.2 — valid JSON but schema failure shows warning;
        // pure JSON parse failure is silently ignored (11.4)
        const parsed = tryParseJson(urlRaw);
        if (parsed !== undefined) {
          notify('Invalid filter in URL — it has been ignored', { type: 'warning' });
        }
      }
      return;
    }

    const stored = readFromStorage();
    if (stored !== null) {
      const result = validate(tryParseJson(stored));
      if (!result.valid) {
        // Requirement 11.1
        notify('Saved filter was invalid and has been discarded', { type: 'warning' });
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateFilterSet = useCallback((fs: FilterSet) => {
    setFilterSet(fs);
  }, []);

  const applyFilters = useCallback(() => {
    setFilterSet((current) => {
      const params = translateFilterSet(current);
      // Requirement 5.1, 5.2 — push to react-admin, reset page to 1
      setFilters(params, {}, { debounce: false });
      // Requirement 8.1, 8.2 — write URL param without navigation
      writeUrlParam(encodeToUrl(current));
      return current;
    });
  }, [setFilters]);

  const saveFilters = useCallback(() => {
    setFilterSet((current) => {
      const serialized = serialize(current);
      if (storageAvailable) {
        writeToStorage(serialized);
        // Requirement 7.3
        notify('Filter saved', { type: 'success' });
      } else {
        notify('Filter persistence is disabled', { type: 'info', autoHideDuration: undefined });
      }
      return current;
    });
  }, [storageAvailable, notify]);

  const removeClause = useCallback((id: string) => {
    setFilterSet((current) => {
      const updated: FilterSet = {
        ...current,
        clauses: current.clauses.filter((c) => c.id !== id),
      };
      // Requirement 4.3 — re-apply after removal
      const params = translateFilterSet(updated);
      setFilters(params, {}, { debounce: false });
      writeUrlParam(encodeToUrl(updated));
      return updated;
    });
  }, [setFilters]);

  return {
    filterSet,
    panelOpen,
    setPanelOpen,
    updateFilterSet,
    applyFilters,
    saveFilters,
    removeClause,
  };
}

function tryParseJson(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}
