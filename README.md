# TutorBridge

Connects students with teachers in Georgia. Students apply to classes, teachers approve them, and companies sponsor teachers. Built with Next.js; currently runs on mock data.

## Run it

```
npm install
npm run dev
```

Open http://localhost:3000. `JWT_SECRET` must be set in `.env.local` (see `.env.example`).

## Demo accounts

All sample accounts use the password in the `demo` block at the top of `data/data.json`.

| Role | Email |
| --- | --- |
| Teacher | nino@example.com |
| Student | saba@example.com |
| Business | books@example.com |

## Mock data

- `data/data.json` is the starting data. The app never changes it.
- New sign-ups, applications and messages are saved in `.data/db.json`.
- Editing `data/data.json` resets the saved changes. So does `npm run reset-data`.
- **On Vercel, mock data is temporary.** New accounts and messages disappear or show up inconsistently, so use a deployed version as a demo only.

## Switching to MongoDB

The code is in `src/lib/db/mongo.ts`, but it is not in use and **has not been tested against a real database**.

1. Create a MongoDB Atlas cluster (or use a replica set, version 6 or newer; a standalone server does not support the transactions used).
2. Put its connection string in `.env.local` as `MONGODB_URI`.
3. In `src/lib/db/index.ts`, change `"./mock"` to `"./mongo"`.
4. Run `npm run db:seed` to load the sample data. It refuses to run if the database already has users. Adding `-- --reset` **deletes everything** in the database first.

## Deploy to Vercel

Set `JWT_SECRET` in the project's environment variables, with a different value from your local one. With MongoDB, also set `MONGODB_URI` and allow Vercel to connect under Network Access in Atlas.

## Before real users

- Do not load the sample data into the real database: the demo password is in this repository.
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
