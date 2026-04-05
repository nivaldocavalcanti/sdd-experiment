# Requirements Document

## Introduction

The Persistent Advanced Filter Builder adds a powerful, multi-clause filter interface to the Posts screen. Users can compose complex search conditions using multiple fields, operators, and logical combinators (AND/OR), save those configurations, and have them automatically restored across sessions via localStorage and URL query parameters. The feature integrates with the existing react-admin data provider and preserves pagination and sorting behavior.

## Glossary

- **Filter_Builder**: The UI component that allows users to compose multi-clause filter configurations on the Posts screen.
- **Filter_Clause**: A single filter rule consisting of a field, an operator, and a value.
- **Filter_Set**: An ordered collection of one or more Filter_Clauses combined with a logical operator (AND or OR).
- **Filter_Chip**: A compact UI element displayed above the Posts list representing an active Filter_Clause, with a remove action.
- **Filter_Serializer**: The module responsible for encoding and decoding a Filter_Set to and from URL query parameters and localStorage.
- **Filter_Validator**: The module responsible for validating a deserialized Filter_Set against the expected schema.
- **Data_Provider**: The react-admin data provider that translates a Filter_Set into backend query parameters for the `posts` resource.
- **Posts_Screen**: The page in the application that lists posts and hosts the Filter_Builder.
- **Persistence_Layer**: The combination of localStorage and URL query parameters used to store and restore filter state.

---

## Requirements

### Requirement 1: Filter Builder Availability

**User Story:** As a product user, I want an advanced filter builder on the Posts screen, so that I can access complex filtering without leaving the page.

#### Acceptance Criteria

1. THE Posts_Screen SHALL render the Filter_Builder as part of its toolbar area.
2. THE Filter_Builder SHALL be accessible via an "Advanced Filters" button in the Posts_Screen toolbar.
3. WHEN the "Advanced Filters" button is activated, THE Filter_Builder SHALL expand or open to display the filter clause editor.

---

### Requirement 2: Multi-Clause Filter Composition

**User Story:** As a product user, I want to add multiple filter clauses with different fields and operators, so that I can express precise search conditions.

#### Acceptance Criteria

1. THE Filter_Builder SHALL allow users to add one or more Filter_Clauses to a Filter_Set.
2. THE Filter_Builder SHALL support the following filterable fields for posts: `title` (text), `status` (enum: `published`, `draft`), `published_at` (date), `views` (numeric), and `average_note` (numeric).
3. THE Filter_Builder SHALL support the `equals` operator for text, enum, numeric, and date fields.
4. THE Filter_Builder SHALL support the `contains` operator for text fields.
5. THE Filter_Builder SHALL support the `range` operator for date and numeric fields, requiring both a lower-bound and upper-bound value.
6. WHEN a user selects a field, THE Filter_Builder SHALL update the available operators to only those compatible with the selected field's data type.
7. WHEN a user selects the `range` operator, THE Filter_Builder SHALL display two value inputs labeled "from" and "to".
8. THE Filter_Builder SHALL allow users to remove any individual Filter_Clause from the Filter_Set.
9. THE Filter_Builder SHALL allow users to add a new empty Filter_Clause row to the Filter_Set.

---

### Requirement 3: Logical Combination of Clauses

**User Story:** As a product user, I want to combine filter clauses using AND or OR, so that I can express both inclusive and exclusive search conditions.

#### Acceptance Criteria

1. THE Filter_Builder SHALL provide a logical operator selector with the values `AND` and `OR` that applies to the combination of all Filter_Clauses in the Filter_Set.
2. THE Filter_Builder SHALL default the logical operator to `AND` when a new Filter_Set is created.
3. WHEN the logical operator is changed, THE Filter_Builder SHALL immediately reflect the updated combination logic in the active Filter_Set.

---

### Requirement 4: Active Filter Display as Chips

**User Story:** As a product user, I want to see my active filters displayed as chips above the results list, so that I can quickly understand and manage what filters are applied.

#### Acceptance Criteria

1. THE Posts_Screen SHALL render one Filter_Chip per active Filter_Clause above the posts result list.
2. THE Filter_Chip SHALL display a human-readable summary of the Filter_Clause, including the field name, operator, and value(s).
3. WHEN a user activates the remove action on a Filter_Chip, THE Posts_Screen SHALL remove the corresponding Filter_Clause from the active Filter_Set and re-apply the remaining filters.
4. WHEN the active Filter_Set is empty, THE Posts_Screen SHALL not render any Filter_Chips.

---

### Requirement 5: Applying Filters to the Data Provider

**User Story:** As a product user, I want my filter conditions to be applied to the posts list, so that only matching posts are shown.

#### Acceptance Criteria

1. WHEN the user applies a Filter_Set, THE Data_Provider SHALL receive query parameters derived from the Filter_Set for the `posts` resource.
2. THE Filter_Builder SHALL provide an "Apply" action that triggers the translation of the active Filter_Set into Data_Provider query parameters.
3. WHEN a Filter_Clause uses the `equals` operator, THE Data_Provider SHALL receive a parameter of the form `{ [field]: value }`.
4. WHEN a Filter_Clause uses the `contains` operator, THE Data_Provider SHALL receive a parameter of the form `{ [field]_q: value }`.
5. WHEN a Filter_Clause uses the `range` operator, THE Data_Provider SHALL receive parameters of the form `{ [field]_gte: lowerBound, [field]_lte: upperBound }`.
6. WHEN multiple Filter_Clauses are combined with `AND`, THE Data_Provider SHALL receive all clause parameters merged into a single filter object.
7. WHEN multiple Filter_Clauses are combined with `OR`, THE Data_Provider SHALL receive an `or` array parameter containing each clause's parameter object.

---

### Requirement 6: Pagination and Sorting Compatibility

**User Story:** As a product user, I want pagination and sorting to continue working when filters are active, so that I can navigate large filtered result sets.

#### Acceptance Criteria

1. WHILE a Filter_Set is active, THE Posts_Screen SHALL keep pagination controls visible and functional.
2. WHILE a Filter_Set is active, THE Posts_Screen SHALL keep column sort controls visible and functional.
3. WHEN a Filter_Set is applied or modified, THE Posts_Screen SHALL reset the current page to page 1.
4. WHEN a sort order is changed while a Filter_Set is active, THE Posts_Screen SHALL preserve the active Filter_Set without modification.

---

### Requirement 7: Saving Filter Configurations

**User Story:** As a product user, I want to save my current filter configuration, so that I can reuse it without rebuilding it from scratch.

#### Acceptance Criteria

1. THE Filter_Builder SHALL provide a "Save filter" button.
2. WHEN the "Save filter" button is activated, THE Filter_Serializer SHALL serialize the current Filter_Set and write it to localStorage under the key `advanced-filter-builder:saved`.
3. WHEN a filter is successfully saved, THE Posts_Screen SHALL display a confirmation notification to the user.

---

### Requirement 8: Filter State Persistence via URL

**User Story:** As a product user, I want the active filter state encoded in the URL, so that I can share a filtered view with others.

#### Acceptance Criteria

1. WHEN a Filter_Set is applied, THE Filter_Serializer SHALL encode the Filter_Set as a JSON-serialized, URL-encoded query parameter named `filters` in the browser URL.
2. THE Filter_Serializer SHALL encode the Filter_Set without causing a full page navigation.
3. WHEN the URL contains a `filters` query parameter, THE Filter_Builder SHALL decode and restore the Filter_Set from that parameter on mount.

---

### Requirement 9: Filter State Restoration on Page Load

**User Story:** As a product user, I want my last active filter set restored automatically on page reload, so that I do not lose my work between sessions.

#### Acceptance Criteria

1. WHEN the Posts_Screen mounts and the URL contains a valid `filters` query parameter, THE Filter_Builder SHALL restore the Filter_Set from the URL parameter.
2. WHEN the Posts_Screen mounts and the URL does not contain a `filters` parameter but localStorage contains a valid saved filter under `advanced-filter-builder:saved`, THE Filter_Builder SHALL restore the Filter_Set from localStorage.
3. WHEN both a URL parameter and a localStorage entry are present, THE Filter_Builder SHALL give precedence to the URL parameter.

---

### Requirement 10: Filter Serialization and Deserialization

**User Story:** As a product user, I want filter state to be reliably encoded and decoded, so that saved and shared filters always restore correctly.

#### Acceptance Criteria

1. THE Filter_Serializer SHALL serialize a Filter_Set to a JSON string representation.
2. THE Filter_Serializer SHALL deserialize a JSON string back into a Filter_Set.
3. FOR ALL valid Filter_Set objects, serializing then deserializing SHALL produce an equivalent Filter_Set (round-trip property).
4. THE Filter_Validator SHALL validate a deserialized Filter_Set against the expected schema before it is applied.

---

### Requirement 11: Error Handling for Invalid Filter State

**User Story:** As a product user, I want the application to recover gracefully from corrupted or unparseable filter state, so that I am never left with a broken interface.

#### Acceptance Criteria

1. IF the Filter_Validator determines that a deserialized Filter_Set from localStorage is invalid, THEN THE Filter_Builder SHALL discard the invalid state, apply an empty Filter_Set, and display a warning notification to the user.
2. IF the Filter_Validator determines that a deserialized Filter_Set from the URL `filters` parameter is invalid, THEN THE Filter_Builder SHALL ignore the URL parameter, preserve the current valid Filter_Set, and display a warning notification to the user.
3. IF localStorage is unavailable at runtime, THEN THE Filter_Builder SHALL operate with an in-memory Filter_Set and display a persistent informational notification stating that filter persistence is disabled.
4. IF the `filters` URL query parameter cannot be parsed as valid JSON, THEN THE Filter_Builder SHALL ignore the parameter and preserve the current valid Filter_Set without displaying an error.
