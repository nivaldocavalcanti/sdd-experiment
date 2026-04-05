# Implementation Plan: Persistent Advanced Filter Builder

## Overview

Implement the multi-clause filter builder for the Posts screen in TypeScript using the existing react-admin + MUI stack. Tasks progress from core types and pure logic modules, through UI components, to persistence wiring and integration.

## Tasks

- [ ] 1. Define core types and field definitions
  - Create `src/posts/filterBuilder/types.ts` with `FilterSet`, `FilterClause`, `FilterField`, `FilterOperator`, and `FieldDefinition` interfaces
  - Create `src/posts/filterBuilder/fieldDefinitions.ts` exporting the `FIELD_DEFINITIONS` constant that maps each field to its label, type, and supported operators
  - _Requirements: 2.2, 2.3, 2.4, 2.5_

- [ ] 2. Implement FilterSerializer module
  - [ ] 2.1 Create `src/posts/filterBuilder/FilterSerializer.ts` with `serialize(fs: FilterSet): string` and `deserialize(raw: string): FilterSet` functions
    - `serialize` uses `JSON.stringify`; `deserialize` uses `JSON.parse` and delegates to `FilterValidator`
    - Add `encodeToUrl(fs: FilterSet): string` and `decodeFromUrl(encoded: string): FilterSet` helpers (URL-encode/decode the JSON string)
    - _Requirements: 10.1, 10.2, 8.1, 8.3_

  - [ ]* 2.2 Write property test for serialization round trip (Property 1)
    - Use fast-check to generate arbitrary valid `FilterSet` objects
    - Assert `deserialize(serialize(fs))` deep-equals `fs` for ≥100 iterations
    - `// Feature: advanced-filter-builder, Property 1: Serialization Round Trip`
    - **Validates: Requirements 10.1, 10.2, 10.3**

  - [ ]* 2.3 Write property test for URL encoding round trip (Property 7)
    - Use fast-check to generate arbitrary valid `FilterSet` objects
    - Assert `decodeFromUrl(encodeToUrl(fs))` deep-equals `fs` for ≥100 iterations
    - `// Feature: advanced-filter-builder, Property 7: URL Encoding Round Trip`
    - **Validates: Requirements 8.1, 8.3, 9.1**

- [ ] 3. Implement FilterValidator module
  - [ ] 3.1 Create `src/posts/filterBuilder/FilterValidator.ts` with `validate(obj: unknown): { valid: true; data: FilterSet } | { valid: false; error: string }`
    - Check presence and type of `logic` (`'AND' | 'OR'`), `clauses` array, and each clause's `id`, `field`, `operator`, `value`, and optional `valueTo`
    - Reject unknown `field` or `operator` values; reject `range` clauses missing `valueTo`
    - _Requirements: 10.4, 11.1, 11.2_

  - [ ]* 3.2 Write property test for schema-invalid objects rejected (Property 5)
    - Use fast-check to generate arbitrary `FilterSet` objects with one required field corrupted or removed
    - Assert `FilterValidator.validate` returns `{ valid: false }` for all such inputs
    - `// Feature: advanced-filter-builder, Property 5: Schema-Invalid Objects Rejected`
    - **Validates: Requirements 10.4, 11.1, 11.2**

- [ ] 4. Implement translateFilterSet function
  - [ ] 4.1 Create `src/posts/filterBuilder/translateFilterSet.ts` with `translateFilterSet(fs: FilterSet): Record<string, unknown>`
    - For `AND`: merge all clause params into a single flat object
    - For `OR`: return `{ or: [clauseParams, ...] }`
    - Map `equals` → `{ [field]: value }`, `contains` → `{ [field]_q: value }`, `range` → `{ [field]_gte: value, [field]_lte: valueTo }`
    - _Requirements: 5.3, 5.4, 5.5, 5.6, 5.7_

  - [ ]* 4.2 Write property test for AND translation (Property 3)
    - Use fast-check to generate arbitrary `FilterSet` with `logic: 'AND'`
    - Assert result is a flat object with all clause keys and no `or` key
    - `// Feature: advanced-filter-builder, Property 3: AND Translation Produces Merged Flat Object`
    - **Validates: Requirements 5.3, 5.4, 5.5, 5.6**

  - [ ]* 4.3 Write property test for OR translation (Property 4)
    - Use fast-check to generate arbitrary `FilterSet` with `logic: 'OR'` and ≥2 clauses
    - Assert result has `or` array whose length equals the number of clauses
    - `// Feature: advanced-filter-builder, Property 4: OR Translation Produces or Array`
    - **Validates: Requirements 5.7**

  - [ ]* 4.4 Write property test for operator compatibility invariant (Property 2)
    - Use fast-check to generate arbitrary `FilterClause` values
    - Assert the operator is in the allowed set for the clause's field type per `FIELD_DEFINITIONS`
    - `// Feature: advanced-filter-builder, Property 2: Operator Compatibility Invariant`
    - **Validates: Requirements 2.3, 2.4, 2.5, 2.6**

- [ ] 5. Checkpoint — Ensure all logic-layer tests pass
  - Run `npx jest src/posts/filterBuilder` and confirm all passing; ask the user if questions arise.

- [ ] 6. Implement useFilterState hook
  - Create `src/posts/filterBuilder/useFilterState.ts` implementing the `UseFilterStateReturn` interface from the design
  - On mount: read URL `filters` param first; fall back to localStorage `advanced-filter-builder:saved`; validate via `FilterValidator`; discard and notify on invalid state (Requirements 9.1, 9.2, 9.3, 11.1, 11.2, 11.3, 11.4)
  - `applyFilters()`: call `translateFilterSet`, call react-admin `setFilters`, reset page to 1, write serialized state to URL via `history.replaceState` (Requirements 5.1, 5.2, 6.3, 8.1, 8.2)
  - `saveFilters()`: write to localStorage under `advanced-filter-builder:saved`, show success notification (Requirements 7.2, 7.3)
  - `removeClause(id)`: remove clause from `filterSet` and re-apply (Requirements 4.3)
  - Handle `localStorage` `SecurityError` by operating in-memory and showing persistent info notification (Requirement 11.3)
  - _Requirements: 9.1, 9.2, 9.3, 5.1, 5.2, 6.3, 7.2, 7.3, 8.1, 8.2, 11.1, 11.2, 11.3, 11.4_

  - [ ]* 6.1 Write unit tests for useFilterState hook
    - Test mount with URL param, mount with localStorage, mount with both (URL wins), mount with invalid state (discards and notifies)
    - Test `applyFilters` resets page to 1 and writes URL param
    - Test `saveFilters` writes to localStorage
    - _Requirements: 9.1, 9.2, 9.3, 11.1, 11.2, 11.3_

- [ ] 7. Implement FilterChip and FilterChipBar components
  - [ ] 7.1 Create `src/posts/filterBuilder/FilterChip.tsx` rendering a MUI `Chip` with a human-readable summary (field, operator, value/valueTo) and a delete icon that calls `onRemove`
    - _Requirements: 4.2, 4.3_

  - [ ]* 7.2 Write property test for chip summary content (Property 6)
    - Use fast-check to generate arbitrary `FilterClause` values
    - Render `FilterChip` and assert the rendered text contains the field name, operator name, and all value(s)
    - `// Feature: advanced-filter-builder, Property 6: Chip Summary Contains Field, Operator, and Value`
    - **Validates: Requirements 4.2**

  - [ ] 7.3 Create `src/posts/filterBuilder/FilterChipBar.tsx` rendering one `FilterChip` per clause in the active `FilterSet`; renders nothing when the set is empty
    - _Requirements: 4.1, 4.4_

  - [ ]* 7.4 Write property test for chip count equals clause count (Property 8)
    - Use fast-check to generate arbitrary `FilterSet` objects (including empty)
    - Render `FilterChipBar` and assert the number of rendered chips equals the number of clauses
    - `// Feature: advanced-filter-builder, Property 8: Chip Count Equals Clause Count`
    - **Validates: Requirements 4.1, 4.4**

- [ ] 8. Implement FilterBuilderPanel and sub-components
  - [ ] 8.1 Create `src/posts/filterBuilder/FilterClauseRow.tsx` with `FieldSelector`, `OperatorSelector` (filtered by field type), and `ValueInput`(s)
    - When `range` operator is selected, render two inputs labeled "from" and "to"
    - When field changes, reset operator to the first compatible operator for the new field type
    - _Requirements: 2.3, 2.4, 2.5, 2.6, 2.7, 2.8_

  - [ ] 8.2 Create `src/posts/filterBuilder/FilterBuilderPanel.tsx` with `LogicOperatorSelector` (AND/OR toggle), list of `FilterClauseRow` components, "Add clause" button, "Apply" button, and "Save filter" button
    - Default logic operator to `AND` for new filter sets
    - _Requirements: 2.1, 2.9, 3.1, 3.2, 3.3, 5.2, 7.1_

  - [ ]* 8.3 Write unit tests for FilterBuilderPanel
    - Test that selecting `range` operator shows two value inputs
    - Test that changing field updates available operators
    - Test that "Add clause" appends a new empty row
    - _Requirements: 2.6, 2.7, 2.9_

- [ ] 9. Implement FilterBuilderToolbar and wire into PostListDesktop
  - Create `src/posts/filterBuilder/FilterBuilderToolbar.tsx` extending the existing `TopToolbar` with an "Advanced Filters" toggle button that shows/hides `FilterBuilderPanel`
  - Update `src/posts/PostList.tsx` to replace `postListActions` with `FilterBuilderToolbar`, add `FilterChipBar` above `DataTable`, and pass `useFilterState` values to both components
  - _Requirements: 1.1, 1.2, 1.3, 6.1, 6.2_

- [ ] 10. Checkpoint — Ensure all tests pass
  - Run the full test suite and confirm all passing; ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- fast-check is the property-test library; install it with `npm install --save-dev fast-check` if not already present
- Each property test file should be co-located with its module under `src/posts/filterBuilder/`
- All notifications use react-admin's `useNotify` hook
- URL writes use `history.replaceState` to avoid full navigation
