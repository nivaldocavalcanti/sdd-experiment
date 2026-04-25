## ADDED Requirements

### Requirement: Advanced Filter Builder UI
The system SHALL provide a multi-clause filter builder on the Posts list screen.

#### Scenario: Open Filter Builder
- **WHEN** the user clicks the "Advanced Filters" button on the Posts screen
- **THEN** the system SHALL display the filter builder interface with options to add clauses

### Requirement: Multi-clause Filtering
The system SHALL allow users to add multiple filter clauses using fields, operators, and values.

#### Scenario: Add Filter Clause
- **WHEN** the user adds a clause for "status" with operator "equals" and value "published"
- **THEN** the system SHALL include this clause in the active filter set

#### Scenario: Logical Combinations
- **WHEN** the user adds multiple clauses and selects "AND" or "OR" logic
- **THEN** the system SHALL combine the clauses according to the selected logic

### Requirement: Active Filter Chips
The system SHALL display active filters as removable chips above the list results.

#### Scenario: Remove Filter via Chip
- **WHEN** the user clicks the "remove" icon on an active filter chip
- **THEN** the system SHALL remove that specific filter and refresh the list results

### Requirement: Persistent Filter State
The system SHALL persist the active filter configuration in `localStorage` and the URL.

#### Scenario: URL Synchronization
- **WHEN** the user applies a set of filters
- **THEN** the system SHALL update the URL query parameters to reflect the current filter state

#### Scenario: Restore from URL
- **WHEN** the user navigates to a URL containing filter parameters
- **THEN** the system SHALL automatically apply those filters and populate the filter builder

#### Scenario: Restore from LocalStorage
- **WHEN** the user reloads the page without filter parameters in the URL
- **THEN** the system SHALL restore the last active filters from `localStorage`

### Requirement: Backend Integration
The system SHALL convert filter builder rules into query parameters compatible with the data provider.

#### Scenario: Query Execution
- **WHEN** filters are applied
- **THEN** the system SHALL trigger a data fetch with the mapped filter parameters

### Requirement: Save and Load Configurations
The system SHALL allow users to save and load named filter configurations.

#### Scenario: Save a Filter Configuration
- **WHEN** the user enters a name and clicks "Save Filter" in the builder
- **THEN** the system SHALL store the configuration in `localStorage`

#### Scenario: Load a Saved Configuration
- **WHEN** the user clicks a saved filter chip in the builder
- **THEN** the system SHALL restore the clauses and logic from that configuration

### Requirement: Error Handling
The system SHALL handle invalid or corrupted filter state gracefully.

#### Scenario: Invalid URL Parameters
- **WHEN** the system encounters unparseable or invalid filter parameters in the URL
- **THEN** it SHALL ignore them and notify the user while maintaining a safe default state
