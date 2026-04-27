import { useListContext } from 'react-admin';
import { AdvancedFilterState } from './types';
import { useCallback, useMemo } from 'react';

const STORAGE_KEY = 'ra-advanced-filter-posts';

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
        // Fallback to localStorage or initial state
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

    return {
        advancedFilter,
        updateFilter,
        clearFilter,
        hasFilters: advancedFilter.clauses.length > 0,
    };
};
