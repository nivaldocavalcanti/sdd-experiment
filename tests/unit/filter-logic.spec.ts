import assert from 'node:assert';
import { getFilterFunction } from '../../src/posts/FilterBuilder/filterUtils.js';
import { FilterConfiguration } from '../../src/posts/FilterBuilder/types.js';

const items = [
    { id: 1, title: 'React Admin', status: 'published', views: 100, published_at: '2023-01-01' },
    { id: 2, title: 'Vite and React', status: 'draft', views: 50, published_at: '2023-02-01' },
    { id: 3, title: 'Material UI', status: 'published', views: 200, published_at: '2023-03-01' },
];

console.log('Running unit tests for filter logic...');

// Test 1: Simple equality
{
    const config: FilterConfiguration = {
        root: {
            id: '1',
            logic: 'AND',
            children: [
                { id: '2', field: 'status', operator: 'equals', value: 'published' }
            ]
        }
    };
    const filter = getFilterFunction(config);
    const result = items.filter(filter);
    assert.strictEqual(result.length, 2, 'Should find 2 published items');
    assert.strictEqual(result[0].id, 1);
    assert.strictEqual(result[1].id, 3);
    console.log('✓ Test 1: Simple equality passed');
}

// Test 2: Contains (case-insensitive)
{
    const config: FilterConfiguration = {
        root: {
            id: '1',
            logic: 'AND',
            children: [
                { id: '2', field: 'title', operator: 'contains', value: 'react' }
            ]
        }
    };
    const filter = getFilterFunction(config);
    const result = items.filter(filter);
    assert.strictEqual(result.length, 2, 'Should find 2 items containing "react"');
    const ids = result.map(i => i.id);
    assert.ok(ids.includes(1));
    assert.ok(ids.includes(2));
    console.log('✓ Test 2: Contains passed');
}

// Test 3: Range
{
    const config: FilterConfiguration = {
        root: {
            id: '1',
            logic: 'AND',
            children: [
                { id: '2', field: 'views', operator: 'range', value: [100, 150] }
            ]
        }
    };
    const filter = getFilterFunction(config);
    const result = items.filter(filter);
    assert.strictEqual(result.length, 1);
    assert.strictEqual(result[0].id, 1);
    console.log('✓ Test 3: Range passed');
}

// Test 4: Nested Groups
{
    // (Status = published AND Views > 150) OR (Status = draft)
    const config: FilterConfiguration = {
        root: {
            id: '1',
            logic: 'OR',
            children: [
                {
                    id: '2',
                    logic: 'AND',
                    children: [
                        { id: '3', field: 'status', operator: 'equals', value: 'published' },
                        { id: '4', field: 'views', operator: 'greater_than', value: 150 }
                    ]
                },
                { id: '5', field: 'status', operator: 'equals', value: 'draft' }
            ]
        }
    };
    const filter = getFilterFunction(config);
    const result = items.filter(filter);
    assert.strictEqual(result.length, 2, 'Should find 2 items');
    const ids = result.map(i => i.id);
    assert.ok(ids.includes(2));
    assert.ok(ids.includes(3));
    console.log('✓ Test 4: Nested groups passed');
}

console.log('All unit tests passed successfully!');
