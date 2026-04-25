## Context

The current filtering system on the Posts list screen uses standard react-admin `Filter` components which are limited to simple key-value pairs with implicit `AND` logic. To support complex data analysis, users need a way to build multi-clause queries with `OR` logic, varied operators (contains, range, etc.), and persistence.

## Goals / Non-Goals

**Goals:**
- Provide a row-based query builder UI.
- Support `AND` and `OR` logical operators between clauses.
- Persist filter state in URL and `localStorage`.
- Support field-specific operators (e.g., date range for `published_at`).
- Display active filters as removable chips.

**Non-Goals:**
- Complex nested groups (e.g., `(A AND B) OR (C AND D)`). We will stick to a single level of logical grouping for simplicity.
- Backend-side optimization. Since this is a client-side data provider, filtering will happen in-memory.

## Decisions

### 1. Filter State Representation
We will use a special filter key `_advanced` to store the structured filter builder state. This state will be a JSON-serialized object containing:
- `logic`: "AND" | "OR"
- `clauses`: Array of `{ field, operator, value }`

**Rationale:** Standard react-admin filters are flat objects. By nesting the complex state under a single key, we avoid collisions and make it easier to handle in the `dataProvider`.

### 2. UI Component: `AdvancedFilterBuilder`
A new component will be added to the `PostList` toolbar. It will use a Dialog or a Popover to provide space for the row-based clause builder.

### 3. Data Provider Enhancement
We will modify `src/dataProvider.tsx` to intercept the `_advanced` filter key.
- **Approach:** If `params.filter._advanced` exists, we will apply a custom filter function to the data.
- **Alternatives:** We considered using standard filter keys, but mapping complex `OR` logic and operators like `contains` or `range` to simple keys is brittle.

### 4. Persistence
- **URL:** react-admin automatically syncs filter state to the URL. By using the `_advanced` key, the complex state will be base64-encoded or stringified in the URL.
- **Saved Filters:** We will implement a `SavedFilters` feature using `localStorage` to store named filter sets.

## Risks / Trade-offs

- **[Risk]** URL Length → **[Mitigation]** Use a compact serialization format for the filter state.
- **[Risk]** Complexity of parsing logic in DataProvider → **[Mitigation]** Implement a robust helper function `applyAdvancedFilters(data, rules)` with unit tests.
- **[Risk]** UI clashing with standard filters → **[Mitigation]** Ensure `AdvancedFilterBuilder` and standard `FilterButton` work together by merging states.
