# Java Full Stack App

This project is now split into a Spring Boot REST backend and a React frontend.

## Technology Stack

This project uses a modern full-stack JavaScript and Java architecture with a clear separation between the API layer and the UI layer.

### Backend

- Java 17 provides the runtime and language features used by the server-side code.
- Spring Boot 3 powers the REST API, application bootstrapping, and dependency management.
- Spring Web exposes HTTP endpoints for the task management API.
- Spring Data JPA handles persistence and repository-based data access.
- H2 is used as an embedded in-memory database, which keeps the project lightweight and easy to run locally.
- Maven manages backend builds, dependency resolution, and test execution.

### Frontend

- React 19 is used to build the user interface with reusable components.
- Vite provides the frontend development server and production build tooling.
- Tailwind CSS 4 is included for fast utility-first styling and consistent UI composition.
- The frontend is configured to proxy API requests to the backend during development, which simplifies local integration.

### Testing and Development

- Spring Boot test support is used to validate backend behavior.
- The frontend can be built with Vite to verify production readiness.
- A root `run.sh` script is provided to start the backend and frontend together for local development.

## What’s included

- `backend/` Spring Boot 3 API with Maven and H2 database
- `frontend/` React app built with Vite
- a simple task list feature backed by the database
- a root `run.sh` script for local development

## Prerequisites

- Java 17+
- Maven
- Node.js 20+

## Run the backend

```bash
cd backend
mvn spring-boot:run
```

The API will be available at `http://localhost:8080/api/tasks`.

## Run the frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## Run both together

```bash
./run.sh
```

## Build checks

```bash
cd backend
mvn test

cd ../frontend
npm run build
```