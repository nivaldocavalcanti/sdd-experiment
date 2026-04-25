## Why

Users currently lack the ability to create and manage complex, multi-clause search conditions on the Posts screen. Introducing a persistent advanced filter builder will allow users to perform sophisticated data analysis, save their search criteria for later use, and share specific filtered views via URLs.

## What Changes

- **Advanced Filter Builder**: A new UI component on the Posts screen for building complex queries.
- **Persistence**: Filter configurations will be saved to `localStorage` and synchronized with URL query parameters.
- **Chip Navigation**: Active filters will be displayed as removable chips above the list.
- **Data Provider Integration**: Filter rules will be converted into backend-compatible query parameters.
- **State Restoration**: Automatic restoration of filter state from URL or local storage on page load.

## Capabilities

### New Capabilities
- `advanced-filter-builder`: Provides a multi-clause query builder with field/operator/value selection, chip-based active filter management, and persistence across sessions and URLs.

### Modified Capabilities
<!-- No existing capabilities to modify. -->

## Impact

- **Frontend**: New components in the Posts resource.
- **State Management**: Updates to how list filters are handled and persisted.
- **Data Provider**: Potential minor updates to `dataProvider.tsx` if specialized filter mapping is required beyond the standard `Filter` component logic.
- **Dependencies**: Uses existing Material UI and react-admin primitives.
