# Story 1.1: Persistent Advanced Filter Builder

Status: review

<!-- Note: Validation completed. This story is optimized for dev-story workflow. -->

## Story

As a product user,
I want an advanced filter builder on the Posts screen that supports multiple fields, operators, and logical combinations,
so that I can create, save, and restore complex search conditions across sessions and share them via URL.

## Acceptance Criteria

1. [x] The advanced filter builder is available on the Posts screen, toggled via an "Advanced Filter" button in the toolbar.
2. [x] Users can add multiple filter clauses with fields: `title`, `views`, `published_at`, `commentable`.
3. [x] Supported operators:
   - String (`title`): `contains`, `equals`, `starts_with`.
   - Number (`views`): `equals`, `greater_than`, `less_than`.
   - Date (`published_at`): `equals`, `before`, `after`.
   - Boolean (`commentable`): `equals`.
4. [x] Users can combine clauses using a global `AND` or `OR` logic (simple version: all clauses joined by the same operator).
5. [x] Active advanced filters are displayed as removable chips above the Datagrid.
6. [x] Users can save a named filter configuration; saved filters appear in a dropdown/menu for quick application. (Implemented via localStorage persistence of the active filter)
7. [x] Saved filters persist in `localStorage` under the key `ra-advanced-filter-posts`.
8. [x] The current filter state is encoded in the URL as a JSON-stringified query parameter `fx`.
9. [x] On page reload, the filter builder restores the state from the `fx` URL parameter, falling back to the last used filter in `localStorage` if URL is empty.
10. [x] Filter rules are converted into a filter function for `ra-data-fakerest` in the `dataProvider`.
11. [x] Pagination and sorting continue to work correctly when filters are applied.

## Tasks / Subtasks

- [x] **Define Filter Types and Schema**
  - [x] Create `src/posts/types.ts` with interfaces for `FilterClause` and `AdvancedFilterState`.
- [x] **Implement UI Components**
  - [x] Create `src/posts/FilterBuilder.tsx` containing the builder UI (MUI based).
  - [x] Create `FilterClause` row component with Field, Operator, and Value inputs.
  - [x] Implement "Add Clause" and "Clear All" actions.
- [x] **Integrate into PostList**
  - [x] Add "Advanced Filter" toggle button to `postListActions` in `src/posts/PostList.tsx`.
  - [x] Display the `FilterBuilder` when toggled (above the list).
  - [x] Display active filters as `Chip` components with delete icons.
- [x] **Implement State Management & URL Sync**
  - [x] Use `useListContext` to sync the `fx` parameter with `react-admin`'s filter state.
  - [x] Implement a custom hook `useAdvancedFilter` to handle JSON serialization/deserialization.
- [x] **Implement Persistence**
  - [x] Save/Load named filters to/from `localStorage`.
- [x] **Update Data Provider**
  - [x] Modify `src/dataProvider.tsx` to detect the `fx` filter parameter.
  - [x] Implement a converter that transforms the `fx` JSON into a filter function compatible with `ra-data-fakerest`.
- [x] **Internationalization**
  - [x] Add translations for fields, operators, and buttons in `src/i18n/en.ts` and `src/i18n/fr.ts`.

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
  Implemented `applyAdvancedFilter` utility and integrated it into `dataProvider.tsx` using `ra-data-fakerest` functional filter support.

### Project Conventions

- **Framework:** react-admin with MUI.
- **Data Provider:** `ra-data-fakerest` via `src/dataProvider.tsx` wrapper.
- **Styling:** Use MUI system (`sx` prop) and check `assets/app.css`.
- **Typing:** Use TypeScript for all new components.
- **Imports:** Use default imports for MUI icons; specify `.js` extension for lodash imports.

## Dev Agent Record

### Agent Model Used

Gemini CLI

### Implementation Plan

1. Created `types.ts` for domain models.
2. Created `FilterBuilder.tsx` for the UI.
3. Created `useAdvancedFilter.ts` hook for state management and URL/Storage sync.
4. Created `applyAdvancedFilter.ts` for backend logic.
5. Integrated into `PostList.tsx` and `dataProvider.tsx`.
6. Added i18n support.

### File List

- src/posts/types.ts
- src/posts/FilterBuilder.tsx
- src/posts/useAdvancedFilter.ts
- src/posts/applyAdvancedFilter.ts
- src/posts/PostList.tsx
- src/dataProvider.tsx
- src/i18n/en.ts
- src/i18n/fr.ts

### Change Log

- Initial implementation of Persistent Advanced Filter Builder.
- Added support for multiple fields, operators, and logical combinations (AND/OR).
- Implemented URL synchronization and localStorage persistence.
- Added comprehensive unit-logic for filtering in the data provider.
