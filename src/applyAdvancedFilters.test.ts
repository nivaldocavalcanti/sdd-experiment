import { describe, it, expect } from 'vitest';
import { applyAdvancedFilters, AdvancedFilterState } from './applyAdvancedFilters';

const mockData = [
    { id: 1, title: 'Hello World', views: 100, status: 'published', published_at: '2023-01-01' },
    { id: 2, title: 'Foo Bar', views: 200, status: 'draft', published_at: '2023-02-01' },
    { id: 3, title: 'Hello Again', views: 300, status: 'published', published_at: '2023-03-01' },
];

describe('applyAdvancedFilters', () => {
    it('should return all data if no filters are provided', () => {
        const filter: AdvancedFilterState = { logic: 'AND', clauses: [] };
        expect(applyAdvancedFilters(mockData, filter)).toEqual(mockData);
    });

    it('should filter by equals operator', () => {
        const filter: AdvancedFilterState = {
            logic: 'AND',
            clauses: [{ field: 'status', operator: 'equals', value: 'published' }],
        };
        const result = applyAdvancedFilters(mockData, filter);
        expect(result).toHaveLength(2);
        expect(result[0].id).toBe(1);
        expect(result[1].id).toBe(3);
    });

    it('should filter by contains operator (case insensitive)', () => {
        const filter: AdvancedFilterState = {
            logic: 'AND',
            clauses: [{ field: 'title', operator: 'contains', value: 'foo' }],
        };
        const result = applyAdvancedFilters(mockData, filter);
        expect(result).toHaveLength(1);
        expect(result[0].id).toBe(2);
    });

    it('should handle AND logic', () => {
        const filter: AdvancedFilterState = {
            logic: 'AND',
            clauses: [
                { field: 'status', operator: 'equals', value: 'published' },
                { field: 'views', operator: 'equals', value: 300 },
            ],
        };
        const result = applyAdvancedFilters(mockData, filter);
        expect(result).toHaveLength(1);
        expect(result[0].id).toBe(3);
    });

    it('should handle OR logic', () => {
        const filter: AdvancedFilterState = {
            logic: 'OR',
            clauses: [
                { field: 'id', operator: 'equals', value: 1 },
                { field: 'id', operator: 'equals', value: 2 },
            ],
        };
        const result = applyAdvancedFilters(mockData, filter);
        expect(result).toHaveLength(2);
        expect(result.map(i => i.id)).toContain(1);
        expect(result.map(i => i.id)).toContain(2);
    });

    it('should filter by range operator', () => {
        const filter: AdvancedFilterState = {
            logic: 'AND',
            clauses: [{ field: 'views', operator: 'range', value: [150, 350] }],
        };
        const result = applyAdvancedFilters(mockData, filter);
        expect(result).toHaveLength(2);
        expect(result[0].id).toBe(2);
        expect(result[1].id).toBe(3);
    });
});
