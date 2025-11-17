# Quick Start

This guide shows how to run the backend and frontend locally (Windows PowerShell examples).

Prerequisites
- Node.js (>=16)
- PostgreSQL database

1) Backend

```powershell
cd backend
npm install
# Copy or edit .env.example to .env and set your DATABASE_URL and optional PORT
# Example .env content:
# DATABASE_URL="postgresql://user:password@localhost:5432/ats_db?schema=public"
# PORT=3010
npx prisma generate
npx prisma migrate dev --name init
npm run seed
npm run dev
```

API will be available at `http://localhost:3010/api`.

Uploads are served at `http://localhost:3010/uploads`.


2) Frontend

Open a PowerShell in `frontend` folder:

```powershell
cd frontend
npm install
# You can customize the API base and port using the .env file provided.
# .env already includes REACT_APP_API_BASE and PORT for development.
npm start
```

The frontend runs at `http://localhost:3000` by default (or the `PORT` you set) and will call the backend at the `REACT_APP_API_BASE` URL.

Notes
- The Prisma schema is in `backend/prisma/schema.prisma`.
- Seed script populates `Country` (España), `State` (Spanish provinces), `Source` and `Status`.
- Candidate CRUD endpoints, autocompletes and file upload are implemented.

If you prefer, I can run migrations and seed for you (I cannot execute commands on your machine without permission).