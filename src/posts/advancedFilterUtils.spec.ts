import { evaluateAdvancedFilter, FilterGroup } from './advancedFilterUtils';

describe('evaluateAdvancedFilter', () => {
    const record = {
        title: 'Hello World',
        views: 100,
        published_at: new Date('2023-01-01'),
        commentable: true,
        category: 'tech',
    };

    it('should match a simple AND filter', () => {
        const filter: FilterGroup = {
            id: '1',
            operator: 'AND',
            children: [
                { id: '2', field: 'title', operator: 'contains', value: 'Hello' },
                { id: '3', field: 'views', operator: 'equals', value: 100 },
            ],
        };
        expect(evaluateAdvancedFilter(record, filter)).toBe(true);
    });

    it('should not match if one clause fails in AND', () => {
        const filter: FilterGroup = {
            id: '1',
            operator: 'AND',
            children: [
                { id: '2', field: 'title', operator: 'contains', value: 'Hello' },
                { id: '3', field: 'views', operator: 'equals', value: 200 },
            ],
        };
        expect(evaluateAdvancedFilter(record, filter)).toBe(false);
    });

    it('should match an OR filter if one clause matches', () => {
        const filter: FilterGroup = {
            id: '1',
            operator: 'OR',
            children: [
                { id: '2', field: 'title', operator: 'contains', value: 'Goodbye' },
                { id: '3', field: 'views', operator: 'equals', value: 100 },
            ],
        };
        expect(evaluateAdvancedFilter(record, filter)).toBe(true);
    });

    it('should handle range operator', () => {
        const filter: FilterGroup = {
            id: '1',
            operator: 'AND',
            children: [
                { id: '2', field: 'views', operator: 'range', value: [50, 150] },
            ],
        };
        expect(evaluateAdvancedFilter(record, filter)).toBe(true);
    });

    it('should handle nested groups', () => {
        const filter: FilterGroup = {
            id: '1',
            operator: 'AND',
            children: [
                { id: '2', field: 'category', operator: 'equals', value: 'tech' },
                {
                    id: '3',
                    operator: 'OR',
                    children: [
                        { id: '4', field: 'views', operator: 'equals', value: 100 },
                        { id: '5', field: 'views', operator: 'equals', value: 200 },
                    ],
                },
            ],
        };
        expect(evaluateAdvancedFilter(record, filter)).toBe(true);
    });
});
