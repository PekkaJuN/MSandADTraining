# Person Manager

Modern Software and Application Development course training app.

React + TypeScript frontend, Node.js + Express backend, SQLite database.

## Run

Backend (port 3001):

    cd backend
    npm install
    npm start

Frontend (port 5173), in a second terminal:

    cd frontend
    npm install
    npm run dev

Open http://localhost:5173. The database file `backend/db/persons.db` is created on first start.

## API

| Method | URL                | Action          |
|--------|--------------------|-----------------|
| GET    | /api/persons       | Get all persons |
| GET    | /api/persons/:id   | Get one person  |
| POST   | /api/persons       | Add new person  |
| PUT    | /api/persons/:id   | Update person   |
| DELETE | /api/persons/:id   | Delete person   |

Body for POST/PUT: `{ "name": "...", "address": "..." }`
