import { useState, useCallback, useEffect } from 'react';
import { useListContext, useNotify } from 'react-admin';
import { FilterGroup, LogicalOperator } from './advancedFilterUtils';

const STORAGE_KEY = 'ra_advanced_filters_posts';
const ACTIVE_FILTER_KEY = 'ra_active_advanced_filter_posts';

const isStorageAvailable = () => {
    try {
        localStorage.setItem('test', 'test');
        localStorage.removeItem('test');
        return true;
    } catch (e) {
        return false;
    }
};

export const useAdvancedFilters = () => {
    const { filterValues, setFilters } = useListContext();
    const notify = useNotify();
    const [isBuilderOpen, setIsBuilderOpen] = useState(false);
    const [savedFilters, setSavedFilters] = useState<Record<string, FilterGroup>>({});
    
    // Initialize filter from URL or localStorage
    const [currentFilter, setCurrentFilter] = useState<FilterGroup>(() => {
        if (filterValues._advanced) {
            try {
                return typeof filterValues._advanced === 'string'
                    ? JSON.parse(filterValues._advanced)
                    : filterValues._advanced;
            } catch (e) {
                console.error('Failed to parse advanced filter from URL', e);
            }
        }
        
        if (isStorageAvailable()) {
            const saved = localStorage.getItem(ACTIVE_FILTER_KEY);
            if (saved) {
                try {
                    return JSON.parse(saved);
                } catch (e) {
                    console.error('Failed to parse advanced filter from localStorage', e);
                }
            }
        } else {
            // Inform user only once? Or just once on mount
        }
        
        return {
            id: crypto.randomUUID(),
            operator: 'AND' as LogicalOperator,
            children: [],
        };
    });

    // Load saved filters on mount
    useEffect(() => {
        if (isStorageAvailable()) {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
                try {
                    setSavedFilters(JSON.parse(saved));
                } catch (e) {
                    console.error('Failed to load saved filters', e);
                }
            }
        } else {
            notify('LocalStorage is unavailable. Filter persistence is disabled.', { type: 'warning' });
        }
    }, [notify]);

    // Sync currentFilter when list filters change (e.g. from URL or other instances)
    useEffect(() => {
        if (filterValues._advanced) {
            try {
                const parsed = typeof filterValues._advanced === 'string'
                    ? JSON.parse(filterValues._advanced)
                    : filterValues._advanced;
                setCurrentFilter(parsed);
            } catch (e) {
                console.error('Failed to parse advanced filter from filters', e);
            }
        }
    }, [filterValues._advanced]);

    const toggleBuilder = useCallback(() => {
        setIsBuilderOpen(open => !open);
    }, []);

    const applyFilter = useCallback((filter: FilterGroup) => {
        setCurrentFilter(filter);
        setFilters({ ...filterValues, _advanced: filter }, undefined, true);
        if (isStorageAvailable()) {
            localStorage.setItem(ACTIVE_FILTER_KEY, JSON.stringify(filter));
        }
    }, [filterValues, setFilters]);

    const saveFilter = useCallback((name: string, filter: FilterGroup) => {
        const newSavedFilters = { ...savedFilters, [name]: filter };
        setSavedFilters(newSavedFilters);
        if (isStorageAvailable()) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(newSavedFilters));
        }
    }, [savedFilters]);

    const removeSavedFilter = useCallback((name: string) => {
        const newSavedFilters = { ...savedFilters };
        delete newSavedFilters[name];
        setSavedFilters(newSavedFilters);
        if (isStorageAvailable()) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(newSavedFilters));
        }
    }, [savedFilters]);

    const clearFilters = useCallback(() => {
        const emptyFilter = {
            id: crypto.randomUUID(),
            operator: 'AND' as LogicalOperator,
            children: [],
        };
        setCurrentFilter(emptyFilter);
        const { _advanced, ...rest } = filterValues;
        setFilters(rest, undefined, true);
        if (isStorageAvailable()) {
            localStorage.removeItem(ACTIVE_FILTER_KEY);
        }
    }, [filterValues, setFilters]);

    return {
        isBuilderOpen,
        toggleBuilder,
        currentFilter,
        applyFilter,
        savedFilters,
        saveFilter,
        removeSavedFilter,
        clearFilters,
    };
};
