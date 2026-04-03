---

description: "Task list for Advanced Filter Builder implementation"
---

# Tasks: Advanced Filter Builder

**Input**: Design documents from `specs/001-advanced-filter-builder/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, quickstart.md

**Tests**: Tests are MANDATORY according to Principle III of the Project Constitution ("Empirical Validation"). Every bug fix or feature MUST be accompanied by a reproduction script or an automated test (unit or E2E).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Create project structure `src/posts/FilterBuilder/` per implementation plan
- [x] T002 Verify project dependencies in `package.json` (ra-data-fakerest, MUI)
- [x] T003 [P] Add translation keys for Filter Builder in `src/i18n/en.ts` and `src/i18n/fr.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T004 Define Filter types (FilterClause, FilterGroup, FilterConfiguration) in `src/posts/FilterBuilder/types.ts`
- [x] T005 [P] Implement base64 URL encoding/decoding utilities in `src/posts/FilterBuilder/utils.ts`
- [x] T006 Implement filter-to-query translation logic in `src/posts/FilterBuilder/filterUtils.ts`
- [x] T007 [P] Create unit tests for filter logic in `tests/unit/filter-logic.spec.ts`
- [x] T008 Update `src/dataProvider.tsx` to handle `filter_complex` parameter from the UI

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Create and Apply Complex Filters (Priority: P1) 🎯 MVP

**Goal**: Build and apply nested filters with AND/OR logic

**Independent Test**: Add multiple filter rows, click apply, and verify the list updates correctly in the UI.

### Tests for User Story 1 (MANDATORY per Principle III) ⚠️

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [x] T009 [P] [US1] Create integration test for filter building in `tests/e2e/advanced-filter.spec.ts`

### Implementation for User Story 1

- [x] T010 [P] [US1] Implement `FilterClause` component in `src/posts/FilterBuilder/FilterClause.tsx`
- [x] T011 [P] [US1] Implement recursive `FilterGroup` component in `src/posts/FilterBuilder/FilterGroup.tsx`
- [x] T012 [US1] Implement main `FilterBuilder` entry point in `src/posts/FilterBuilder/index.tsx`
- [x] T013 [US1] Integrate `FilterBuilder` into `src/posts/PostList.tsx`
- [x] T014 [US1] Implement filter chips display above the list in `src/posts/PostList.tsx`

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: User Story 2 - Persist Filters via URL and Local Storage (Priority: P2)

**Goal**: Restore filter state from URL or localStorage on page load

**Independent Test**: Apply a filter, reload the page, and verify it's restored.

### Tests for User Story 2 (MANDATORY per Principle III) ⚠️

- [x] T015 [P] [US2] Add E2E test for URL/LocalStorage restoration in `tests/e2e/advanced-filter.spec.ts`

### Implementation for User Story 2

- [x] T016 [P] [US2] Implement `useFilterPersistence` hook in `src/posts/FilterBuilder/useFilterPersistence.ts`
- [x] T017 [US2] Integrate persistence hook into `FilterBuilder` and `PostList`
- [x] T018 [US2] Add logic to reset to page 1 when filters change in `src/posts/PostList.tsx`

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently

---

## Phase 5: User Story 3 - Save and Manage Filter Configurations (Priority: P3)

**Goal**: Save named filter configurations to localStorage

**Independent Test**: Save a filter with a name, then select it from a list to re-apply.

### Tests for User Story 3 (MANDATORY per Principle III) ⚠️

- [x] T019 [P] [US3] Add E2E test for named filters management in `tests/e2e/advanced-filter.spec.ts`

### Implementation for User Story 3

- [x] T020 [P] [US3] Implement `SavedFilterList` component in `src/posts/FilterBuilder/SavedFilterList.tsx`
- [x] T021 [US3] Add "Save filter" button and dialog in `src/posts/FilterBuilder/index.tsx`
- [x] T022 [US3] Implement logic for deleting and selecting saved filters

**Checkpoint**: All user stories should now be independently functional

---

## Phase N: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [x] T023 [P] Ensure accessibility (ARIA labels) in `FilterBuilder` components
- [x] T024 [P] Finalize French translations in `src/i18n/fr.ts`
- [x] T025 Run `quickstart.md` validation scenarios

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
- **Polish (Final Phase)**: Depends on all desired user stories being complete

### Parallel Opportunities

- T002, T003 can run in parallel
- T005, T007 can run in parallel within Phase 2
- Once Phase 2 is complete, US1 and US2 can be developed in parallel if UI and logic are decoupled

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Test User Story 1 independently

### Incremental Delivery

1. Foundation ready
2. Add User Story 1 (MVP!)
3. Add User Story 2 (Persistence)
4. Add User Story 3 (Saved Filters)
