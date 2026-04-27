import { useListContext } from 'react-admin';
import { AdvancedFilterState, FilterClause, NamedFilter } from './types';
import { useCallback, useMemo } from 'react';

const STORAGE_KEY = 'ra-advanced-filter-posts';
const SAVED_FILTERS_KEY = 'ra-saved-filters-posts';

const INITIAL_STATE: AdvancedFilterState = {
    logic: 'AND',
    clauses: [],
};

export const useAdvancedFilter = () => {
    const { filterValues, setFilters } = useListContext();

    const advancedFilter: AdvancedFilterState = useMemo(() => {
        if (filterValues.fx) {
            try {
                return JSON.parse(filterValues.fx);
            } catch (e) {
                console.error('Failed to parse advanced filter from URL', e);
            }
        }
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            try {
                return JSON.parse(saved);
            } catch (e) {
                console.error('Failed to parse advanced filter from localStorage', e);
            }
        }
        return INITIAL_STATE;
    }, [filterValues.fx]);

    const savedFilters: NamedFilter[] = useMemo(() => {
        const saved = localStorage.getItem(SAVED_FILTERS_KEY);
        if (saved) {
            try {
                return JSON.parse(saved);
            } catch (e) {
                console.error('Failed to parse saved filters', e);
            }
        }
        return [];
    }, []);

    const updateFilter = useCallback((newState: AdvancedFilterState) => {
        const fx = newState.clauses.length > 0 ? JSON.stringify(newState) : undefined;
        setFilters({ ...filterValues, fx }, undefined, true);
        if (fx) {
            localStorage.setItem(STORAGE_KEY, fx);
        } else {
            localStorage.removeItem(STORAGE_KEY);
        }
    }, [filterValues, setFilters]);

    const clearFilter = useCallback(() => {
        const { fx, ...otherFilters } = filterValues;
        setFilters(otherFilters, undefined, true);
        localStorage.removeItem(STORAGE_KEY);
    }, [filterValues, setFilters]);

    const removeClause = useCallback((id: string) => {
        const newClauses = advancedFilter.clauses.filter(c => c.id !== id);
        updateFilter({ ...advancedFilter, clauses: newClauses });
    }, [advancedFilter, updateFilter]);

    const saveNamedFilter = useCallback((name: string) => {
        const newNamedFilter: NamedFilter = { ...advancedFilter, name };
        const updated = [...savedFilters.filter(f => f.name !== name), newNamedFilter];
        localStorage.setItem(SAVED_FILTERS_KEY, JSON.stringify(updated));
    }, [advancedFilter, savedFilters]);

    const deleteNamedFilter = useCallback((name: string) => {
        const updated = savedFilters.filter(f => f.name !== name);
        localStorage.setItem(SAVED_FILTERS_KEY, JSON.stringify(updated));
    }, [savedFilters]);

    return {
        advancedFilter,
        updateFilter,
        clearFilter,
        removeClause,
        hasFilters: advancedFilter.clauses.length > 0,
        savedFilters,
        saveNamedFilter,
        deleteNamedFilter,
    };
};
