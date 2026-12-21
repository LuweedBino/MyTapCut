# MyTapCut

A video editor in the browser, with an AI helper, B-roll builder, auto captions, free music & sound effects, and a private Media Vault. Works on phones, tablets, laptops and desktops.

## Run it locally

```bash
cp .env.example .env   # fill in DATABASE_URL and AUTH_SECRET at least
npm install
npx prisma migrate dev
npm run dev
```

## Hosting on Vercel

1. Import this repo in Vercel.
2. Add a Postgres database (Storage → Neon or Supabase) — it sets `DATABASE_URL`.
3. Add a Blob store (Storage → Blob) for the Media Vault — it sets `BLOB_READ_WRITE_TOKEN`.
4. Set `AUTH_SECRET` (any random 32+ characters) and `GEMINI_API_KEY` (for the AI helper).
5. Deploy. The build creates the database tables.

See `AGENTS.md` for how the code is organised.
