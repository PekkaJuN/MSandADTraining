# Architecture

Person Manager is a Modern Software and Application Development course training app. It is a small three-tier web application for managing person records (name and address).

## Overview

```mermaid
flowchart LR
    U[User / Browser] -->|http://localhost:5173| FE[Frontend<br/>React + TypeScript<br/>Vite dev server]
    FE -->|/api/* proxied| BE[Backend<br/>Node.js + Express<br/>port 3001]
    BE -->|SQL via better-sqlite3| DB[(SQLite<br/>backend/db/persons.db)]
```

| Tier | Technology | Location | Port |
|------|------------|----------|------|
| Presentation | React 18, TypeScript, Vite 8 | `frontend/` | 5173 |
| Application / API | Node.js, Express 4 | `backend/` | 3001 |
| Data | SQLite (better-sqlite3) | `backend/db/persons.db` | – (file) |

## Folder structure

```
MSandADTraining/
├── backend/
│   ├── db.js           # Opens SQLite database, creates table if missing
│   ├── server.js       # Express app and REST endpoints
│   └── package.json
├── frontend/
│   ├── index.html      # HTML entry point
│   ├── vite.config.ts  # Vite config, /api proxy to backend
│   ├── tsconfig.json
│   ├── package.json
│   └── src/
│       ├── main.tsx    # React entry point
│       ├── App.tsx     # UI: form, five action buttons, result table
│       ├── api.ts      # Typed fetch wrapper for the REST API
│       ├── types.ts    # Person interface
│       └── App.css     # Styles
├── docs/
│   └── architecture.md
├── README.md
└── PROMTS.md
```

## Frontend

- **`App.tsx`** holds all UI state (`id`, `name`, `address`, list of persons, status message) with React `useState`. Each button calls one function in `api.ts` and shows the result or error message.
- **`api.ts`** wraps `fetch` in a generic `request<T>()` helper that sets JSON headers, throws an `Error` with the backend's `error` message on non-2xx responses, and handles `204 No Content`.
- **`types.ts`** defines the shared `Person` shape: `{ id: number; name: string; address: string }`.
- In development the Vite dev server proxies `/api` requests to `http://localhost:3001`, so the frontend uses relative URLs and no CORS issues arise in the browser.

## Backend

- **`server.js`** creates the Express app with `express.json()` body parsing and `cors()`, validates input (`name` and `address` required, trimmed), and defines the REST endpoints.
- **`db.js`** opens `db/persons.db` (creating the `db` folder if needed) with better-sqlite3 (synchronous API) and creates the table on startup.
- All SQL uses prepared statements with `?` parameters, which prevents SQL injection.

### REST API

| Button | Method | Endpoint | Success | Errors |
|--------|--------|----------|---------|--------|
| Get all persons | GET | `/api/persons` | 200 + array | – |
| Get one person | GET | `/api/persons/:id` | 200 + person | 404 |
| Add new person | POST | `/api/persons` | 201 + created person | 400 |
| Update person | PUT | `/api/persons/:id` | 200 + updated person | 400, 404 |
| Delete person | DELETE | `/api/persons/:id` | 204 | 404 |

Request body for POST and PUT:

```json
{ "name": "Matti Meikäläinen", "address": "Esimerkkikatu 1, Helsinki" }
```

## Data model

```sql
CREATE TABLE IF NOT EXISTS persons (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  name    TEXT NOT NULL,
  address TEXT NOT NULL
);
```

The database file is created automatically on first backend start and is excluded from git (`.gitignore`).

## Request flow example: Update person

```mermaid
sequenceDiagram
    participant U as User
    participant FE as React App
    participant BE as Express API
    participant DB as SQLite
    U->>FE: Fill ID, name, address; click "Update person"
    FE->>BE: PUT /api/persons/3 {name, address}
    BE->>BE: Validate body
    BE->>DB: UPDATE persons SET name=?, address=? WHERE id=?
    DB-->>BE: changes = 1
    BE-->>FE: 200 {id, name, address}
    FE->>BE: GET /api/persons
    BE->>DB: SELECT * FROM persons
    DB-->>BE: rows
    BE-->>FE: 200 [persons]
    FE-->>U: Success message + refreshed table
```

## Known limitations

- No authentication or authorization: anyone who can reach the backend can read and change data.
- CORS allows all origins.
- No length limits on name/address, and no global JSON error handler.
- No automated tests or linting yet.

See the audit notes in the project history for suggested improvements.
