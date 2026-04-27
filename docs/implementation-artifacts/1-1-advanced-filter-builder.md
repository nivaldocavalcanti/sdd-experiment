# Story 1.1: Persistent Advanced Filter Builder

Status: ready-for-dev

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a product user,
I want an advanced filter builder on the Posts screen that supports multiple fields, operators, and logical combinations,
so that I can create, save, and restore complex search conditions across sessions and share them via URL.

## Acceptance Criteria

1. The advanced filter builder is available on the Posts screen.
2. Users can add multiple filter clauses with fields such as status, date, and text.
3. Supported operators include `equals`, `contains`, and `range` for dates or numeric values.
4. Users can combine clauses using `AND` and `OR`.
5. Active filters are displayed as removable chips.
6. Users can save a filter configuration with a “Save filter” button.
7. Saved filters persist in `localStorage`.
8. Saved filter state is encoded in the URL as query parameters.
9. On page reload, the filter builder restores the last active filter set automatically from URL or local storage.
10. Filter rules are converted into backend query parameters compatible with the data provider.
11. Pagination and sorting continue to work correctly when filters are applied.

## Tasks / Subtasks

- [ ] Implement UI for Filter Builder row (Field, Operator, Value) (AC: 1, 2, 3)
  - [ ] Create `FilterClause` component for single row.
  - [ ] Implement dropdowns for fields and operators based on field type.
- [ ] Implement Logical Combination logic (AND/OR) (AC: 4)
  - [ ] Allow grouping or sequential combination of clauses.
- [ ] Integrate Filter Builder into Posts screen (AC: 1)
  - [ ] Add builder toggle/trigger in `PostList.tsx`.
- [ ] Implement active filter chips display and removal (AC: 5)
  - [ ] Use `react-admin` or MUI `Chip` components above the datagrid.
- [ ] Implement "Save filter" button and localStorage persistence (AC: 6, 7)
  - [ ] Create a `usePersistentFilters` hook or similar.
- [ ] Implement URL synchronization for filter state (AC: 8, 9)
  - [ ] Sync state with `react-router-dom` search params.
- [ ] Map builder rules to data provider query parameters (AC: 10)
  - [ ] Update `src/dataProvider.tsx` if necessary to handle complex filter objects or convert them to standard react-admin filter format.
- [ ] Verify pagination/sorting compatibility (AC: 11)
- [ ] Handle error scenarios
  - [ ] Fallback to safe default if state is corrupted.
  - [ ] Inform user if localStorage is unavailable.

## Dev Notes

- **Framework:** react-admin with MUI.
- **Data Provider:** `ra-data-fakerest` via `src/dataProvider.tsx` wrapper.
- **Styling:** Use MUI system and check `assets/app.css`.
- **Typing:** Use TypeScript for all new components.
- **Imports:** Use default imports for MUI icons; specify `.js` extension for lodash imports.

### Project Structure Notes

- Resource: `posts` located in `src/posts/`.
- Layout: Custom layout in `src/Layout.tsx`.
- Data Provider: Logic for backend query mapping should ideally reside in `src/dataProvider.tsx` or a dedicated utility.

### References

- User Story Source: [Source: docs/advanced-filter-builder-user-story.md]
- Project Conventions: [Source: GEMINI.md]

## Dev Agent Record

### Agent Model Used

Gemini CLI

### Debug Log References

### Completion Notes List

### File List
- src/posts/PostList.tsx
- src/dataProvider.tsx
- src/posts/FilterBuilder.tsx (new)
