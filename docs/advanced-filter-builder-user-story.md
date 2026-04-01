# Persistent Advanced Filter Builder

## User Story Title

Persistent Advanced Filter Builder

## Story Description

As a product user, I want an advanced filter builder on the Posts screen that supports multiple fields, operators, and logical combinations, so that I can create, save, and restore complex search conditions across sessions and share them via URL.

## Acceptance Criteria

- The advanced filter builder is available on the Posts screen.
- Users can add multiple filter clauses with fields such as status, date, and text.
- Supported operators include `equals`, `contains`, and `range` for dates or numeric values.
- Users can combine clauses using `AND` and `OR`.
- Active filters are displayed as removable chips.
- Users can save a filter configuration with a “Save filter” button.
- Saved filters persist in `localStorage`.
- Saved filter state is encoded in the URL as query parameters.
- On page reload, the filter builder restores the last active filter set automatically from URL or local storage.
- Filter rules are converted into backend query parameters compatible with the data provider.
- Pagination and sorting continue to work correctly when filters are applied.

## Error / Exception Scenarios

- If saved filter state is invalid or corrupted, fall back to a safe default (no filters) and notify the user.
- If URL query params cannot be parsed, ignore them and preserve the current valid filter state.
- If localStorage is unavailable, continue working with in-memory filter state and inform the user that persistence is disabled.

## UX Notes

- Use a builder-style interface with row-based filter clauses and field/operator/value controls.
- Show active filters as chips above the result list, each with a remove action.
- Provide clear feedback when filters are saved, restored, or applied.
- Keep pagination and sorting controls visible and active while filters are engaged.
