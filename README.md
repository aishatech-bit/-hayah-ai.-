# Hayah AI

Student-life companion for Nigerian students. Node.js (OOP JavaScript) backend + a single-page frontend in `public/`.

## Run locally
    npm install
    npm start        # http://localhost:3000

## Deploy on Vercel
1. Push this folder to GitHub and import it in Vercel.
2. Add environment variables: `HAYAH_SECRET` (long random string). For persistence also `SUPABASE_URL` and `SUPABASE_SERVICE_KEY`.
3. In Supabase run: `create table users (email text primary key, data jsonb not null);` (leave RLS on with no policies; only the server uses the service key).

Without Supabase the server stores users in memory, so accounts reset on restart. Never put the service key in the browser.

## Structure
- `src/App.js` routes and rate limiting
- `src/AuthService.js` scrypt password hashing and signed tokens
- `src/ProgressService.js` server-side points, daily caps
- `src/FieldCatalog.js` fields, tasks, quizzes and words
- `src/Repository.js` Memory and Supabase storage
