# Red Star Blood Donor Directory

Next.js app (UI + API) for **Red Star Youth Center – North Kottachery Blood Bank**.


## Stack

- **Next.js** App Router (pages + `/api` route handlers)
- **MongoDB Atlas** via Mongoose
- TypeScript, Tailwind CSS, Zod

## Getting started

```bash
npm install

# Create .env.local with MONGODB_URI (see .env.example)
npm run dev
```

App: http://localhost:3000  
API: http://localhost:3000/api/...

Seed donors (only if DB is empty):

```bash
npm run seed
```

## API endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/stats` | Community stats |
| `GET` | `/api/blood-groups` | Donor counts per blood group |
| `GET` | `/api/donors` | List/filter donors |
| `GET` | `/api/donors/:id` | Donor by id |
| `POST` | `/api/donors` | Register a donor |
| `POST` | `/api/traffic` | Track page/call/whatsapp |

## Deploy on Vercel (one project)

1. Import this GitHub repo (root directory = `.`)
2. Add env var:

| Name | Value |
|------|--------|
| `MONGODB_URI` | Atlas URI (`.../redstar?retryWrites=true&w=majority`) |

3. Deploy

No separate backend project. No CORS needed (same origin).  
In Atlas **Network Access**, allow `0.0.0.0/0`.
