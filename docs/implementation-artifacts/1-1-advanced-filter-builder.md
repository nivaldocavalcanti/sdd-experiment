# Story 1.1: Persistent Advanced Filter Builder

Status: ready-for-dev

<!-- Note: Validation completed. This story is optimized for dev-story workflow. -->

## Story

As a product user,
I want an advanced filter builder on the Posts screen that supports multiple fields, operators, and logical combinations,
so that I can create, save, and restore complex search conditions across sessions and share them via URL.

## Acceptance Criteria

1. The advanced filter builder is available on the Posts screen, toggled via an "Advanced Filter" button in the toolbar.
2. Users can add multiple filter clauses with fields: `title`, `views`, `published_at`, `commentable`.
3. Supported operators:
   - String (`title`): `contains`, `equals`, `starts_with`.
   - Number (`views`): `equals`, `greater_than`, `less_than`.
   - Date (`published_at`): `equals`, `before`, `after`.
   - Boolean (`commentable`): `equals`.
4. Users can combine clauses using a global `AND` or `OR` logic (simple version: all clauses joined by the same operator).
5. Active advanced filters are displayed as removable chips above the Datagrid.
6. Users can save a named filter configuration; saved filters appear in a dropdown/menu for quick application.
7. Saved filters persist in `localStorage` under the key `ra-advanced-filter-posts`.
8. The current filter state is encoded in the URL as a JSON-stringified query parameter `fx`.
9. On page reload, the filter builder restores the state from the `fx` URL parameter, falling back to the last used filter in `localStorage` if URL is empty.
10. Filter rules are converted into a filter function for `ra-data-fakerest` in the `dataProvider`.
11. Pagination and sorting continue to work correctly when filters are applied.

## Tasks / Subtasks

- [ ] **Define Filter Types and Schema**
  - [ ] Create `src/posts/types.ts` with interfaces for `FilterClause` and `AdvancedFilterState`.
- [ ] **Implement UI Components**
  - [ ] Create `src/posts/FilterBuilder.tsx` containing the builder UI (MUI based).
  - [ ] Create `FilterClause` row component with Field, Operator, and Value inputs.
  - [ ] Implement "Add Clause" and "Clear All" actions.
- [ ] **Integrate into PostList**
  - [ ] Add "Advanced Filter" toggle button to `postListActions` in `src/posts/PostList.tsx`.
  - [ ] Display the `FilterBuilder` when toggled (above the list).
  - [ ] Display active filters as `Chip` components with delete icons.
- [ ] **Implement State Management & URL Sync**
  - [ ] Use `useListContext` to sync the `fx` parameter with `react-admin`'s filter state.
  - [ ] Implement a custom hook `useAdvancedFilter` to handle JSON serialization/deserialization.
- [ ] **Implement Persistence**
  - [ ] Save/Load named filters to/from `localStorage`.
- [ ] **Update Data Provider**
  - [ ] Modify `src/dataProvider.tsx` to detect the `fx` filter parameter.
  - [ ] Implement a converter that transforms the `fx` JSON into a filter function compatible with `ra-data-fakerest`.
- [ ] **Internationalization**
  - [ ] Add translations for fields, operators, and buttons in `src/i18n/en.ts` and `src/i18n/fr.ts`.

## Dev Notes

### Technical Strategy

- **Filter State Format:**

  ```json
  {
    "logic": "AND",
    "clauses": [
      { "field": "title", "operator": "contains", "value": "react" },
      { "field": "views", "operator": "greater_than", "value": 100 }
    ]
  }
  ```

- **React-Admin Sync:** Use `setFilters({ ...filterValues, fx: JSON.stringify(advancedFilter) })`.
- **Data Provider Implementation:**
  In `src/dataProvider.tsx`, inside `getList`:

  ```typescript
  if (params.filter.fx) {
      const advancedFilter = JSON.parse(params.filter.fx);
      params.filter = (item) => {
          // implementation of the logic based on advancedFilter
      };
  }
  ```

### Project Conventions

- **Framework:** react-admin with MUI.
- **Data Provider:** `ra-data-fakerest` via `src/dataProvider.tsx` wrapper.
- **Styling:** Use MUI system (`sx` prop) and check `assets/app.css`.
- **Typing:** Use TypeScript for all new components.
- **Imports:** Use default imports for MUI icons; specify `.js` extension for lodash imports.

## Dev Agent Record

### Agent Model Used

Gemini CLI

### File List

- src/posts/PostList.tsx
- src/dataProvider.tsx
- src/posts/FilterBuilder.tsx (new)
- src/posts/types.ts (new)
- src/i18n/en.ts
- src/i18n/fr.ts
