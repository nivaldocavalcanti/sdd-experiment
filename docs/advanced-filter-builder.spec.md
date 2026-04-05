---
name: Advanced Filter Builder
description: A persistent, builder-style interface for complex search conditions on the Posts screen.
targets:
  - ../src/posts/PostList.tsx
  - ../src/posts/AdvancedFilterBuilder.tsx
  - ../src/posts/useAdvancedFilters.ts
---

# Advanced Filter Builder

## Core UI & Logic

- **Builder Interface:** A row-based interface for adding filter clauses.
  `[@test] ../src/posts/AdvancedFilterBuilder.spec.tsx`
- **Fields & Operators:** Supports common Post fields (title, status, published_at, views) and operators (equals, contains, range).
  `[@test] ../src/posts/AdvancedFilterBuilder.spec.tsx`
- **Nested Groups:** Allows grouping filter clauses with `AND` or `OR` logical operators.
  `[@test] ../src/posts/AdvancedFilterBuilder.spec.tsx`
- **Toggle Button:** A button in the Posts list toolbar to open the Advanced Filter Builder.
  `[@test] ../src/posts/PostList.spec.tsx`

## Filter Visualization

- **Active Filter Chips:** Display active filters as removable chips above the list.
  `[@test] ../src/posts/PostList.spec.tsx`
- **Remove Action:** Clicking the "X" on a chip removes that specific filter clause.
  `[@test] ../src/posts/PostList.spec.tsx`

## Persistence & URL Sync

- **Named Filters:** Users can save the current filter configuration with a custom name.
  `[@test] ../src/posts/useAdvancedFilters.spec.ts`
- **localStorage Persistence:** Saved named filters are stored in `localStorage`.
  `[@test] ../src/posts/useAdvancedFilters.spec.ts`
- **URL Synchronization:** The active filter state is encoded and updated in the URL query parameters.
  `[@test] ../src/posts/useAdvancedFilters.spec.ts`
- **Auto-Restore:** Restores the last active filter set from the URL or `localStorage` on page load.
  `[@test] ../src/posts/useAdvancedFilters.spec.ts`

## Data Integration

- **Backend Query Conversion:** Converts the nested filter structure into a format compatible with the `react-admin` data provider.
  `[@test] ../src/posts/useAdvancedFilters.spec.ts`
- **Pagination & Sorting:** Filters work seamlessly with existing pagination and sorting controls.
  `[@test] ../src/posts/PostList.spec.tsx`

## Error Handling

- **Invalid State:** Fallback to an empty filter set and notify the user if the saved state or URL parameters are corrupted.
  `[@test] ../src/posts/useAdvancedFilters.spec.ts`
- **localStorage Unavailable:** Inform the user and use in-memory state if `localStorage` is blocked or unavailable.
  `[@test] ../src/posts/useAdvancedFilters.spec.ts`
