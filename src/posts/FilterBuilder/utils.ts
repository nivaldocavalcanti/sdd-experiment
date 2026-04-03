import { FilterConfiguration } from './types';

export const encodeFilter = (filter: FilterConfiguration): string => {
    try {
        const json = JSON.stringify(filter);
        return btoa(encodeURIComponent(json));
    } catch (e) {
        console.error('Failed to encode filter', e);
        return '';
    }
};

export const decodeFilter = (
    encoded: string
): FilterConfiguration | undefined => {
    try {
        const json = decodeURIComponent(atob(encoded));
        return JSON.parse(json) as FilterConfiguration;
    } catch (e) {
        console.error('Failed to decode filter', e);
        return undefined;
    }
};
