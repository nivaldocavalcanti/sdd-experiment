# Data Model: Advanced Filter Builder

## Entities

### FilterClause

Represents a single atomic condition.

- `id`: Unique identifier (string).
- `field`: The field to filter on (e.g., "status", "published_at").
- `operator`: The comparison operator (e.g., "equals", "contains", "range").
- `value`: The comparison value (string, number, or array for range).

### FilterGroup

A collection of clauses and subgroups combined with a single logical operator.

- `id`: Unique identifier (string).
- `logic`: Logical operator ("AND" | "OR").
- `children`: Array of (FilterClause | FilterGroup).

### FilterConfiguration

The top-level object representing a complete filter setup.

- `name`: Optional name for saved filters.
- `root`: Root `FilterGroup`.

## Validation Rules

- `FilterGroup` must contain at least one child.
- `FilterClause` field, operator, and value must not be empty.
- `range` operator requires exactly two values.

## URL Schema

- `?filter_complex=<base64_encoded_json>`
- Where the JSON follows the `FilterConfiguration` structure.
