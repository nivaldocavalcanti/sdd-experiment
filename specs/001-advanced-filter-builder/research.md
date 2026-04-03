# Decision: Arbitrary Nesting UI Implementation

Rationale: Support for arbitrary nesting requires a recursive UI structure. Material UI's `Box` or `Card` can be used to visually group clauses, with buttons to add subgroups or clauses within each group.
Alternatives considered: Flat list with precedence (rejected as it doesn't meet the "arbitrary nesting" requirement), Indented list (visually confusing for deep nesting).

# Decision: Data Provider Integration

Rationale: React-admin's `dataProvider.getList` receives a `filter` object. For complex nested filters, we will need to define a structured JSON format (e.g., matching the `FilterConfiguration` entity) and ensure the data provider (or a wrapper) can translate this into the backend query. Since we use `ra-data-fakerest`, we may need to customize its filtering logic or pre-process the filter object.
Alternatives considered: Converting to a string query (less flexible for the data provider), Using multiple simple filter calls (inefficient).

# Decision: URL Encoding for Nested Filters

Rationale: Use a compressed JSON-in-URL approach (e.g., using `query-string` with a custom encoder or `base64` for the filter object) to keep the URL manageable while preserving the nested structure.
Alternatives considered: Flattening the URL params (lossy or extremely verbose for nesting).
