<!--
Sync Impact Report
Version change: 1.0.0 -> 1.1.0
List of modified principles:
- None
Added sections:
- VI. Visual Harmony & Pixel-Perfect Alignment
Removed sections: None
Templates requiring updates (✅ updated):
- .specify/templates/tasks-template.md (Added UI consistency check to Polish phase)
- .specify/templates/plan-template.md (Alignment verified)
- .specify/templates/spec-template.md (Alignment verified)
Follow-up TODOs: None
-->

# React-admin Simple Example Constitution

## Core Principles

### I. Framework Fidelity

Strictly adhere to `react-admin` and Material UI (MUI) patterns. Use built-in hooks (`useNotify`, `useRedirect`, etc.) and components. Avoid custom abstractions that deviate from the core framework unless explicitly required for the experiment.

### II. TypeScript Strictness

All new code MUST be fully typed. Use strict null checks. Avoid `any` and unsafe type assertions. Ensure prop types are clearly defined for all components.

### III. Empirical Validation (NON-NEGOTIABLE)

Every bug fix or feature MUST be accompanied by a reproduction script or an automated test (unit or E2E). Validation is the only path to finality. Use the project's existing test infrastructure. Tests should be written before or alongside implementation.

### IV. Minimalist & Clean Architecture

Keep the "Simple Example" simple. Prioritize readability and maintainability over "just-in-case" flexibility. Consolidate logic into clean abstractions rather than threading state across unrelated layers.

### V. Internationalization & Accessibility

Support both English and French using `ra-i18n-polyglot`. All UI strings MUST be externalized. Ensure components follow MUI accessibility guidelines.

### VI. Visual Harmony & Pixel-Perfect Alignment

Custom components MUST be indistinguishable from native framework components in style, spacing, and behavior.

- **Icon Selection**: Avoid duplicating icons used for distinct framework features. Use specific icons (e.g., `TuneIcon`) for specialized tools to differentiate them from standard filters.
- **Alignment & Dimensions**: Ensure precise vertical and horizontal alignment. Use framework-standard line-heights (typically 1.5) and padding (e.g., `4px 5px` for toolbar buttons).
- **Structural Integrity**: Avoid unnecessary wrapping elements (like extra `Box` components) that break framework-managed layout and alignment. Use `React.Fragment` when a wrapper is not semantically required.

## Technical Constraints

- **Build Tool**: Vite
- **Data Provider**: `ra-data-fakerest` for client-side data simulation.
- **State Management**: React Query and React Router (as provided by react-admin).
- **Import Style**: Use default imports for MUI icons. Specify file extensions for `lodash` imports (e.g., `import get from 'lodash/get.js'`).

## Experiment Workflow

- Implementations MUST be isolated in their respective tool branches (Kiro, Spec-Kit, Tessl).
- The `advanced-filter-builder-user-story.md` serves as the primary specification for feature comparisons.
- Each tool implementation should be evaluated for developer experience, code quality, and alignment with these principles.

## Governance

- This constitution supersedes all other informal practices and general defaults.
- Amendments require a version bump:
  - MAJOR: Backward incompatible governance or principle removals.
  - MINOR: New principle or section added.
  - PATCH: Clarifications, wording, or non-semantic refinements.
- All Pull Requests and tool-generated code MUST verify compliance with these principles.
- Use `GEMINI.md` for project-specific foundational mandates.

**Version**: 1.1.0 | **Ratified**: 2026-04-02 | **Last Amended**: 2026-04-03
