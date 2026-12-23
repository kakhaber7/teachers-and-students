# TutorBridge

Connects students with teachers in Georgia. Students apply to classes, teachers approve them, and companies sponsor teachers. Built with Next.js and MongoDB.

## Run it

```
npm install
npm run dev
```

Open http://localhost:3000. `JWT_SECRET` and `MONGODB_URI` must be set in `.env.local` (see `.env.example`). The database starts empty: sign up to create the first accounts.

## Database

MongoDB Atlas (or a replica set, version 6 or newer; a standalone server does not support the transactions used). Data goes in the `tutorbridge` database. Collections and indexes are created on first use. In Atlas, allow your IP address under Network Access.

## Google sign-in

Optional: the button is hidden until `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set. Create an OAuth client of type "Web application" in the Google Cloud console with these authorized redirect URIs:

- `http://localhost:3000/auth/google/callback`
- `https://<your domain>/auth/google/callback`

An email that already has a password account cannot log in through Google, because sign-up does not verify email addresses.

## Deploy to Vercel

Set `JWT_SECRET` (a different value from your local one) and `MONGODB_URI` in the project's environment variables, and allow the host to connect under Network Access in Atlas.

## Before real users

- Use a separate database for development.
- Login and sign-up allow 5 requests a minute per IP address, then block it for 15 minutes. The counts are in memory, so each server instance has its own and a restart clears them. Move them to a shared store for stronger protection.

## Where things are

| Path | Contents |
| --- | --- |
| `src/lib/db` | All data access |
| `src/lib/auth.ts` | JWT session cookie |
| `src/lib/forms.ts` | Validation rules |
| `src/lib/i18n` | English and Georgian text |
| `src/app/actions` | Form submissions |
