# Objective

Implement a Persistent Advanced Filter Builder on the Posts screen per the user story, supporting multiple fields, complex operators (equals, contains, range), logical combinations (AND/OR), URL encoding, and localStorage persistence.

## Key Files & Context

- `src/posts/PostList.tsx`: Needs updating to integrate the new `AdvancedFilterBuilder` UI, potentially replacing or augmenting the existing `FilterButton` and quick filters.
- `src/posts/AdvancedFilterBuilder.tsx` (New): Will contain the UI component for building complex queries, managing state, rendering active filter chips, and handling `localStorage` saving.
- `src/dataProvider.tsx`: Will be enhanced to intercept the `posts` resource `getList` method, parsing the advanced filter rules and applying them using a custom in-memory filter function compatible with `ra-data-fakerest`.

## Implementation Steps

### 1. Define Filter Data Structures

Establish the TypeScript interfaces for the advanced filter state to ensure type safety and consistent URL/localStorage serialization:

```typescript
export type Operator = 'equals' | 'contains' | 'range';
export type LogicalOperator = 'AND' | 'OR';

export interface FilterClause {
    id: string; // Unique ID for keying and removal
    field: string; // e.g., 'title', 'published_at', 'views'
    operator: Operator;
    value: any; // string, boolean, or array [min, max] for range
}

export interface AdvancedFilterState {
    logicalOperator: LogicalOperator;
    clauses: FilterClause[];
}
```

### 2. Create `AdvancedFilterBuilder` Component (`src/posts/AdvancedFilterBuilder.tsx`)

Build the React component that provides the builder interface:

- **State Management:** Use `useListFilterContext` from `react-admin` to read and write to `filterValues._advanced`. This automatically handles encoding the state into the URL query parameters.
- **Persistence:** On mount, check if `filterValues._advanced` exists. If not, attempt to read from `localStorage.getItem('ra_advanced_filters_posts')`. If valid data is found, apply it using `setFilters`.
- **Builder UI:** Render a collapsible section (or Dialog) containing:
  - A toggle to switch between `AND` / `OR` combinations.
  - A list of rows for each clause, containing `Select` for the field, `Select` for the operator (filtered based on the field type), and dynamic `Input` fields for the value (e.g., two inputs for `range`, a text input for `contains`).
  - An "Add Filter" button.
  - A "Save filter" button that serializes the current `_advanced` state to `localStorage` and shows a confirmation notification.
- **Active Chips:** Render MUI `Chip` components for each active clause above the results table, allowing users to quickly remove individual filters.

### 3. Update `PostList` (`src/posts/PostList.tsx`)

- Import and render the `<AdvancedFilterBuilder />` component within `PostListDesktop` and `PostListMobile`.
- Ensure it coexists cleanly with the `TopToolbar` actions. We may replace `postFilter` with the new builder or render it alongside the `SearchInput`.

### 4. Update Data Provider (`src/dataProvider.tsx`)

`ra-data-fakerest` does not natively support complex `AND/OR` nested objects. We must intercept the filter and evaluate it in memory:

- In the `getList` interception logic, check if `resource === 'posts'` and `params.filter._advanced` exists.
- If it exists, extract `_advanced` from the `filter` object so the standard data provider doesn't choke on it.
- Pass a custom `filter` function to the inner `dataProvider.getList`:

  ```typescript
  filter: (item: any) => {
      // 1. Evaluate standard filters first
      // 2. Evaluate each clause in `_advanced.clauses` against `item`
      // 3. Combine results using `_advanced.logicalOperator` (Array.every for AND, Array.some for OR)
      // Return true if the item matches all criteria.
  }
  ```

### 5. Error Handling & Fallbacks

- Wrap all `localStorage` interactions in `try/catch` blocks to prevent crashes if storage is disabled or quota exceeded. Notify the user if persistence fails.
- Add a validation step when parsing the `_advanced` object from URL or localStorage. If the structure is corrupted or unreadable, discard it, fall back to an empty filter state, and notify the user.

## Verification & Testing

- **UI Interaction:** Verify clauses can be added, updated, and removed.
- **Filtering Logic:** Add multiple clauses (e.g., `views range 10-100 AND title contains "a"`) and verify the data provider correctly filters the local dataset. Test both `AND` and `OR` logic.
- **Persistence:** Save a filter, refresh the browser, and ensure the state is restored from the URL. Clear the URL, refresh, and verify it restores from `localStorage`.
- **Resilience:** Manually set invalid JSON in `localStorage('ra_advanced_filters_posts')`, refresh the page, and ensure the application recovers gracefully to a default state without crashing.
- **Pagination/Sorting:** Ensure that applying advanced filters properly resets pagination to page 1 and respects the active sort order.
