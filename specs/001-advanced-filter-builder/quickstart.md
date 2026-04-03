# Quickstart: Advanced Filter Builder

## Development Setup

1. Ensure the `001-advanced-filter-builder` branch is checked out.
2. Run `npm install` to ensure all dependencies (including `ra-data-fakerest`) are available.

## Usage

1. Navigate to the "Posts" screen.
2. The "Advanced Filter" button should be visible in the list actions area.
3. Click to open the builder.
4. Add clauses, change operators, or add nested groups.
5. Click "Apply" to update the list.
6. Click "Save" to persist the current setup to local storage.

## Validation

- Verify the list updates correctly for each logical combination.
- Verify page reload restores the filter state.
- Verify sharing the URL with another browser/session restores the same state.
