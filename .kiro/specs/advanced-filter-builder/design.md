# Design Document: Persistent Advanced Filter Builder

## Overview

The Persistent Advanced Filter Builder adds a multi-clause filter interface to the Posts screen in the react-admin application. Users compose filter conditions using fields, operators, and values; combine them with AND/OR logic; and have the resulting filter state persisted across sessions via localStorage and URL query parameters.

The feature is built entirely within the existing react-admin + MUI stack. It introduces a `FilterBuilder` component that integrates with react-admin's `List` filter system, a `FilterSerializer` module for encoding/decoding state, and a `FilterValidator` module for schema validation. No new backend endpoints are required — the feature translates filter state into the query parameters already understood by the existing `fakerest` data provider.

---

## Architecture

The feature is organized into three layers:

1. **UI Layer** — React components rendered inside the Posts screen toolbar and above the data table.
2. **Logic Layer** — Pure functions for serialization, deserialization, validation, and translation of filter state to data provider parameters.
3. **Persistence Layer** — localStorage and URL query parameter read/write, coordinated on mount and on filter apply.

```mermaid
graph TD
    A[PostListDesktop] --> B[FilterBuilderToolbar]
    B --> C[FilterBuilderPanel]
    C --> D[FilterClauseRow]
    A --> E[FilterChipBar]
    E --> F[FilterChip]
    C --> G[FilterSerializer]
    C --> H[FilterValidator]
    G --> I[localStorage]
    G --> J[URL ?filters param]
    C --> K[useFilterState hook]
    K --> L[react-admin useListContext]
```

**Key design decisions:**

- The `FilterBuilder` state is managed in a custom `useFilterState` hook that owns the in-memory `FilterSet` and coordinates persistence.
- react-admin's `useListContext` / `setFilters` is used to push translated filter parameters to the data provider, keeping pagination reset behavior consistent with react-admin conventions.
- Serialization and validation are pure functions, making them straightforward to property-test.
- The URL `filters` parameter is written with `history.replaceState` (no full navigation), and read on component mount.

---

## Components and Interfaces

### Component Tree

```
PostListDesktop
└── List (react-admin)
    ├── FilterBuilderToolbar          (replaces/extends TopToolbar)
    │   └── FilterBuilderPanel        (collapsible, shown when "Advanced Filters" active)
    │       ├── LogicOperatorSelector (AND | OR toggle)
    │       ├── FilterClauseRow[]     (one per clause)
    │       │   ├── FieldSelector
    │       │   ├── OperatorSelector
    │       │   └── ValueInput(s)
    │       ├── AddClauseButton
    │       ├── ApplyButton
    │       └── SaveFilterButton
    └── FilterChipBar                 (rendered above DataTable)
        └── FilterChip[]
```

### Component Interfaces

```typescript
// The complete filter state
interface FilterSet {
  logic: 'AND' | 'OR';
  clauses: FilterClause[];
}

// A single filter rule
interface FilterClause {
  id: string;           // stable key for React list rendering
  field: FilterField;
  operator: FilterOperator;
  value: string;        // primary value
  valueTo?: string;     // upper bound for 'range' operator
}

type FilterField = 'title' | 'status' | 'published_at' | 'views' | 'average_note';
type FilterOperator = 'equals' | 'contains' | 'range';

// Field metadata used to drive UI
interface FieldDefinition {
  name: FilterField;
  label: string;
  type: 'text' | 'enum' | 'date' | 'numeric';
  enumValues?: string[];   // only for type 'enum'
}

// Props for FilterBuilderPanel
interface FilterBuilderPanelProps {
  filterSet: FilterSet;
  onChange: (filterSet: FilterSet) => void;
  onApply: () => void;
  onSave: () => void;
}

// Props for FilterChip
interface FilterChipProps {
  clause: FilterClause;
  onRemove: (id: string) => void;
}
```

### useFilterState Hook

```typescript
interface UseFilterStateReturn {
  filterSet: FilterSet;
  panelOpen: boolean;
  setPanelOpen: (open: boolean) => void;
  updateFilterSet: (fs: FilterSet) => void;
  applyFilters: () => void;
  saveFilters: () => void;
  removeClause: (id: string) => void;
}

function useFilterState(): UseFilterStateReturn;
```

The hook:
1. On mount, reads URL `filters` param first; falls back to localStorage `advanced-filter-builder:saved`.
2. Validates any restored state via `FilterValidator`; discards and notifies on invalid state.
3. Exposes `applyFilters()` which translates the current `FilterSet` to data provider params via `translateFilterSet`, calls react-admin's `setFilters`, resets page to 1, and writes the serialized state to the URL.
4. Exposes `saveFilters()` which writes the current `FilterSet` to localStorage and shows a success notification.

---

## Data Models

### FilterSet Schema (JSON)

```json
{
  "logic": "AND",
  "clauses": [
    {
      "id": "abc123",
      "field": "title",
      "operator": "contains",
      "value": "foo"
    },
    {
      "id": "def456",
      "field": "views",
      "operator": "range",
      "value": "100",
      "valueTo": "500"
    }
  ]
}
```

### Field Definitions

| Field          | Type    | Supported Operators          |
|----------------|---------|------------------------------|
| `title`        | text    | `equals`, `contains`         |
| `status`       | enum    | `equals`                     |
| `published_at` | date    | `equals`, `range`            |
| `views`        | numeric | `equals`, `range`            |
| `average_note` | numeric | `equals`, `range`            |

### Data Provider Parameter Translation

| Operator   | Field      | Data Provider Params                              |
|------------|------------|---------------------------------------------------|
| `equals`   | `title`    | `{ title: value }`                                |
| `contains` | `title`    | `{ title_q: value }`                              |
| `equals`   | `views`    | `{ views: value }`                                |
| `range`    | `views`    | `{ views_gte: value, views_lte: valueTo }`        |
| `equals`   | `status`   | `{ status: value }`                               |

For `AND` logic: all clause params are merged into a single flat object.
For `OR` logic: params are wrapped in an `or` array: `{ or: [{ title_q: "foo" }, { views_gte: 100 }] }`.

### Persistence

| Storage          | Key                              | Content                        |
|------------------|----------------------------------|--------------------------------|
| localStorage     | `advanced-filter-builder:saved`  | JSON-serialized `FilterSet`    |
| URL query param  | `filters`                        | URL-encoded JSON `FilterSet`   |

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Serialization Round Trip

*For any* valid `FilterSet` object, serializing it to a JSON string and then deserializing that string SHALL produce a `FilterSet` that is deeply equal to the original.

**Validates: Requirements 10.1, 10.2, 10.3**

### Property 2: Operator Compatibility Invariant

*For any* `FilterClause` with a valid `field` value, the set of operators available for that clause SHALL be exactly the operators listed as compatible with that field's data type — no more, no fewer.

**Validates: Requirements 2.3, 2.4, 2.5, 2.6**

### Property 3: AND Translation Produces Merged Flat Object

*For any* `FilterSet` with `logic: 'AND'` and one or more clauses, `translateFilterSet` SHALL return a single flat object whose keys are the union of all individual clause parameter keys, with no `or` array present.

**Validates: Requirements 5.3, 5.4, 5.5, 5.6**

### Property 4: OR Translation Produces `or` Array

*For any* `FilterSet` with `logic: 'OR'` and two or more clauses, `translateFilterSet` SHALL return an object containing an `or` array whose length equals the number of clauses, where each element is the parameter object for the corresponding clause.

**Validates: Requirements 5.7**

### Property 5: Schema-Invalid Objects Rejected by Validator

*For any* object that does not conform to the `FilterSet` schema (e.g., missing `logic`, missing `clauses`, unknown `operator` value, unknown `field` value, `range` clause missing `valueTo`), `FilterValidator.validate` SHALL return a failure result and SHALL NOT produce a usable `FilterSet`.

**Validates: Requirements 10.4, 11.1, 11.2**

### Property 6: Chip Summary Contains Field, Operator, and Value

*For any* `FilterClause`, the human-readable summary string rendered inside its `FilterChip` SHALL contain the field name, the operator name, and all value(s) associated with the clause (both `value` and `valueTo` for `range` clauses).

**Validates: Requirements 4.2**

### Property 7: URL Encoding Round Trip

*For any* valid `FilterSet`, encoding it to a URL `filters` query parameter and then decoding that parameter SHALL produce a `FilterSet` deeply equal to the original.

**Validates: Requirements 8.1, 8.3, 9.1**

### Property 8: Chip Count Equals Clause Count

*For any* `FilterSet` with N clauses (including N = 0), the `FilterChipBar` SHALL render exactly N `FilterChip` elements.

**Validates: Requirements 4.1, 4.4**

---

## Error Handling

| Scenario | Behavior |
|---|---|
| localStorage unavailable (SecurityError) | Catch on read/write; operate in-memory; show persistent info notification "Filter persistence is disabled" |
| localStorage value is not valid JSON | Discard; apply empty FilterSet; show warning notification |
| localStorage value is valid JSON but fails schema validation | Discard; apply empty FilterSet; show warning notification |
| URL `filters` param is not valid JSON | Silently ignore; preserve current FilterSet; no notification |
| URL `filters` param is valid JSON but fails schema validation | Ignore; preserve current FilterSet; show warning notification |
| URL param present and localStorage present | URL param takes precedence |
| `range` operator with missing `valueTo` | Validator rejects the clause; treated as invalid |

All notifications use react-admin's `useNotify` hook to stay consistent with the existing notification system.

---

## Testing Strategy

### Unit Tests (example-based)

- `FilterSerializer.serialize` / `deserialize` with known inputs
- `FilterValidator.validate` with valid and invalid shapes
- `translateFilterSet` for each operator type and both logic modes
- `useFilterState` hook: mount with URL param, mount with localStorage, mount with both (URL wins), mount with invalid state
- `FilterChip` renders correct summary text for each operator type
- `FilterBuilderPanel` shows two value inputs when `range` operator is selected

### Property-Based Tests

Use **fast-check** (already compatible with the Vite/Jest setup) with a minimum of **100 iterations** per property.

Each test is tagged with a comment in the format:
`// Feature: advanced-filter-builder, Property N: <property text>`

| Property | Test Description | Generator |
|---|---|---|
| P1: Serialization Round Trip | `fc.assert` that `deserialize(serialize(fs))` deep-equals `fs` | Arbitrary valid `FilterSet` |
| P2: Operator Compatibility | For any generated `FilterClause`, operator is in the allowed set for its field type | Arbitrary `FilterClause` |
| P3: AND Translation | For any AND `FilterSet`, translated result is a flat object with all clause keys, no `or` key | Arbitrary AND `FilterSet` |
| P4: OR Translation | For any OR `FilterSet` with ≥2 clauses, result has `or` array of correct length | Arbitrary OR `FilterSet` |
| P5: Invalid Rejected | For any object with a mutated/missing required field, validator returns failure | Arbitrary `FilterSet` with one field corrupted |
| P6: Chip Summary | For any `FilterClause`, chip summary contains field, operator, and all value(s) | Arbitrary `FilterClause` |
| P7: URL Round Trip | `decodeFromUrl(encodeToUrl(fs))` deep-equals `fs` | Arbitrary valid `FilterSet` |
| P8: Chip Count | For any `FilterSet` with N clauses, `FilterChipBar` renders exactly N chips | Arbitrary `FilterSet` (including empty) |

### Integration Tests (example-based)

- Full PostList render with a pre-seeded URL `filters` param restores and applies the filter
- Applying a filter resets the page to 1
- Saving a filter writes to localStorage under the correct key
- Removing a chip re-applies the remaining clauses
