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

## Deploy to Vercel

Set `JWT_SECRET` (a different value from your local one) and `MONGODB_URI` in the project's environment variables, and allow the host to connect under Network Access in Atlas.

## Before real users

- Use a separate database for development.
- Add rate limiting to login and sign-up.
- **Google sign-in:** find or create the user, then call `createSession` in `src/lib/auth.ts`. Passwords are already optional on user records.

## Where things are

| Path | Contents |
| --- | --- |
| `src/lib/db` | All data access |
| `src/lib/auth.ts` | JWT session cookie |
| `src/lib/forms.ts` | Validation rules |
| `src/lib/i18n` | English and Georgian text |
| `src/app/actions` | Form submissions |
