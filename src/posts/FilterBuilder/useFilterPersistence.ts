import { useEffect } from 'react';
import { useListContext } from 'react-admin';
import { decodeFilter, encodeFilter } from './utils';
import { FilterConfiguration } from './types';

export const useFilterPersistence = (
    setConfig: (config: FilterConfiguration) => void
) => {
    const { filterValues, setFilters } = useListContext();

    // Restore from URL or localStorage on mount
    useEffect(() => {
        const encoded = filterValues.filter_complex;
        if (encoded) {
            const decoded = decodeFilter(encoded);
            if (decoded) {
                setConfig(decoded);
                localStorage.setItem('last_advanced_filter', encoded);
            }
        } else {
            const saved = localStorage.getItem('last_advanced_filter');
            if (saved) {
                const decoded = decodeFilter(saved);
                if (decoded) {
                    setConfig(decoded);
                    setFilters({ ...filterValues, filter_complex: saved }, {});
                }
            }
        }
    }, []);

    // We don't need a watcher here because FilterBuilder handles the updates to setFilters
};
