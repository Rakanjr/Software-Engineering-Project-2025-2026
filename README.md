# urban-fix

## how this project is set up

This project was created with [Better-T-Stack](https://github.com/AmanVarshney01/create-better-t-stack), a modern TypeScript stack that creates template starters for different tool choices. For this project, the choices were  React, TanStack Router, Convex, and Clerk.

## Features

- **TypeScript** - For type safety and improved developer experience
- **TanStack Router** - File-based routing with full type safety
- **TailwindCSS** - Utility-first CSS for rapid UI development
- **shadcn/ui** - Reusable UI components
- **Convex** - Reactive backend-as-a-service platform
- **Authentication** - Clerk
- **Turborepo** - Optimized monorepo build system


## Contribution note

Management Dashboard Pop-up: For implementation details and commits by Soumiya, please refer to the management-dashboard-pop-up feature branch.


## System Requirement

Node v24.14.0 (the latest lts version)
pnpm (we're using v10.17.0)

## Getting Started

First, install the dependencies by running the following command in the root directory of the project (BinaryBunch/)

```bash
pnpm install
```

Then to run both apps (backend sync and frontend) run the following command in the root directory of the project (BinaryBunch/)

```bash
pnpm run dev
```

Open [http://localhost:3001](http://localhost:3001) in your browser to see the web application.
Your app will connect to the Convex cloud backend automatically.

User Account
```
email: JamieRushRandom@gmail.com
password: JamieRush
```

Manager Account
```
email: NotJamieRushRandom@gmail.com
password: NotJamieRush
```

You also can switch roles in 
http://localhost:3001/myAccount
or by hitting the user profile picture top right corner -> My Account -> Role:
(this is for pure testing purposes and wont be in an actual production app)

## Tests

The integration testing documentation is in UrbanFix_Milestone4_Test_Plan_Final.pdf in the root folder.

This project uses **Vitest** for frontend React component testing and **convex-test** for backend database logic testing.

To run the unit tests, type the following (from the root BinaryBunch folder):

```bash
pnpm run test
```


### Prerequisites
Whenever you pull new test files from the repository, ensure your local environment is up to date:
```bash
pnpm install
```

## Project Structure

```
urban-fix/
├── apps/
│   ├── web/         # Frontend application (React + TanStack Router)
├── packages/
│   ├── backend/     # Convex backend functions and schema
│   │   ├── convex/    # Convex functions and schema
│   │   └── .env.local # Convex environment variables
```

## Available Scripts

- `pnpm run dev`: Start all applications in development mode
- `pnpm run build`: Build all applications
- `pnpm run dev:web`: Start only the web application
- `pnpm run dev:setup`: Setup and configure your Convex project
- `pnpm run check-types`: Check TypeScript types across all apps
- `pnpm run test`: To run the unit tests
