## 1. Data Provider Enhancement

- [x] 1.1 Create `applyAdvancedFilters` utility to handle structured `_advanced` filter logic (AND/OR, operators).
- [x] 1.2 Update `src/dataProvider.tsx` to intercept `_advanced` filter key and apply custom filtering.
- [ ] 1.3 Add unit tests for `applyAdvancedFilters` utility.

## 2. Advanced Filter Builder UI

- [x] 2.1 Create `AdvancedFilterBuilder` component with state management for multiple clauses.
- [x] 2.2 Implement row-based UI for adding, removing, and editing filter clauses.
- [x] 2.3 Implement field, operator, and value selection controls.
- [x] 2.4 Add "Apply" and "Clear" actions to the builder UI.

## 3. Integration with Posts List

- [ ] 3.1 Create `AdvancedFilterButton` to toggle the builder UI.
- [ ] 3.2 Update `src/posts/PostList.tsx` to include the `AdvancedFilterButton` in the toolbar.
- [ ] 3.3 Implement `AdvancedFilterChips` to display active builder state as removable chips.
- [ ] 3.4 Ensure standard filters and advanced filters can coexist.

## 4. Persistence & URL Sync

- [ ] 4.1 Implement serialization logic to sync `_advanced` state with react-admin filter parameters.
- [ ] 4.2 Implement "Save Filter" functionality using `localStorage`.
- [ ] 4.3 Implement "Saved Filters" selection menu to restore configurations from `localStorage`.
- [ ] 4.4 Add error handling and fallback logic for invalid stored/URL state.

## 5. Testing & Validation

- [ ] 5.1 Verify multi-clause filtering with AND/OR logic.
- [ ] 5.2 Verify persistence across page reloads and URL sharing.
- [ ] 5.3 Verify pagination and sorting consistency while filters are applied.
- [ ] 5.4 Perform manual UX review of the builder interface.
