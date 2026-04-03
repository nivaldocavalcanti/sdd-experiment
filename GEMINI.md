# GEMINI.md

## Project Overview

This project is a **react-admin simple example**, a comprehensive React application built with TypeScript, Material UI (MUI), and Vite. It serves as a primary example for the `react-admin` framework, used extensively for end-to-end (E2E) testing and as a base for reproducing bugs in a standardized environment.

### Main Technologies

- **Framework:** [react-admin](https://marmelab.com/react-admin/)
- **UI Library:** [Material UI (MUI)](https://mui.com/)
- **Build Tool:** [Vite](https://vitejs.dev/)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
- **State & Data:** [React Query](https://tanstack.com/query/latest), [React Router](https://reactrouter.com/)
- **I18n:** [ra-i18n-polyglot](https://github.com/marmelab/react-admin/tree/master/packages/ra-i18n-polyglot)
- **Data Source:** [ra-data-fakerest](https://github.com/marmelab/react-admin/tree/master/packages/ra-data-fakerest) (client-side data provider)

## Building and Running

### Prerequisites

- Node.js and npm/yarn installed.
- As this project is part of a monorepo, some commands may require context from the root directory.

### Commands

- **Install Dependencies:** `npm install` or `yarn install`
- **Development Mode:** `npm run dev` (Runs the app on `http://localhost:5173` or `http://localhost:8080` if invoked via monorepo scripts).
- **Build for Production:** `npm run build`
- **Preview Production Build:** `npm run serve`
- **Type Checking:** `npm run type-check`
- **Linting:** `npm run lint` (inferred from root config)

### Monorepo Integration

If running from the `react-admin` monorepo root:

- `make install`: Install all dependencies.
- `make run-simple`: Run this example in extended watch mode.

## Architecture and Development Conventions

### Project Structure

- `src/index.tsx`: Main entry point configuring the `<Admin>` component.
- `src/dataProvider.tsx`: Custom data provider wrapper adding lifecycle callbacks (e.g., cascading deletes for posts and comments) and specialized search support.
- `src/authProvider.tsx`: Handles authentication logic (dummy implementation for this example).
- `src/i18nProvider.tsx`: Configures internationalization (supports English and French by default).
- `src/Layout.tsx`: Custom application layout and navigation components.
- `src/[resource]/`: Each resource (`posts`, `comments`, `tags`, `users`) is contained within its own directory.
  - `index.tsx`: Exports the resource configuration (List, Edit, Create, Show components and icons).
  - `[Resource]List.tsx`, `[Resource]Edit.tsx`, etc.: Individual CRUD components.

### Development Guidelines

- **Component Patterns:** Follow `react-admin` best practices for CRUD views. Use the provided hooks (`useNotify`, `useRedirect`, `useRefresh`, etc.) for side effects.
- **Typing:** Use TypeScript for all new components and logic. Ensure strict null checks where possible.
- **Imports:**
  - Use default imports for MUI icons for better performance.
  - Specify file extensions for `lodash` imports (e.g., `import get from 'lodash/get.js'`) as per project ESLint rules.
- **Styling:** Primarily uses MUI's system and custom CSS found in `assets/app.css`.
- **Testing:** E2E tests are typically located in the `cypress` directory of the monorepo root. Unit tests should be placed alongside the components they test, following the `*.spec.tsx` naming convention.

## Active Technologies

- TypeScript 5.x, React 18.x + `react-admin`, `@mui/material`, `ra-data-fakerest`, `ra-i18n-polyglot` (001-advanced-filter-builder)
- `localStorage` for named filters and last-used state. (001-advanced-filter-builder)

## Recent Changes

- 001-advanced-filter-builder: Added TypeScript 5.x, React 18.x + `react-admin`, `@mui/material`, `ra-data-fakerest`, `ra-i18n-polyglot`
