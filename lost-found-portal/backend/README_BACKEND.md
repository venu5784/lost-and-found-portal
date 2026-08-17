# Lost & Found Backend

Install dependencies and run the server locally. Create a `.env` file from `.env.example` and set `MONGODB_URI`.

Install:

```bash
npm install
```

Run (development):

```bash
npm run dev
```

Run (production):

```bash
npm start
```

The API exposes:
- `GET /api/reports` — list reports
- `POST /api/reports` — create a report
