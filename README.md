# Portfolio with admin panel

- `frontend/` React + Vite site (Vercel). The admin panel is at `/admin`.
- `backend/` Express + MongoDB API (a second Vercel project).

## How it fits together

- `backend/lib/schema.js` describes every editable field once. The admin forms and the server validation both come from it.
- The admin calls `/api/...` on the site's own address. `frontend/vercel.json` forwards this to the backend, so sign-in can use a secure cookie.
- `frontend/api/render.js` adds the right title and preview tags to each page's HTML.
- The build saves a copy of the content as a fallback for when the API is down (`scripts/snapshot.js`).

If the backend address changes, update it in `frontend/vercel.json`, `frontend/seo.js` and `frontend/.env.production`.

## Analytics

**Admin → Analytics** shows daily, weekly, monthly and yearly visits. It counts from the day it is deployed.
Days follow Pakistan time; set `ANALYTICS_TIMEZONE` on the backend to change that.
Browsers that have signed in to the admin are not counted.

## Run locally

```
cd backend && npm install && copy .env.example .env   # fill it in, keep MONGODB_DB=portfolio_dev
npm start
```

```
cd frontend && npm install && npm run dev
```

`npm test` in `backend/` runs the API tests against a temporary database, which is deleted afterwards.

## Upgrading the live site

Do these in order.

1. **Change secrets that were ever committed** (database password, admin password, mail app password). The new admin password needs 12 characters or more.
2. **Back up** (with `MONGODB_DB` unset or set to the live database name, `test`):
   `npm run backup` writes to `backend/backups/`, which git ignores.
3. **Preview the data upgrade:** `npm run migrate`. It only adds; it removes nothing.
4. **Apply it:** `npm run migrate -- --apply`
5. **Set the backend's Vercel variables** (see `backend/.env.example`): `MONGODB_URI`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `MAIL_USER`, `MAIL_PASS`. `JWT_SECRET` is no longer used.
6. **Deploy the backend, then the frontend.**
7. Open `/admin`, sign in, and check the site.

The admin account is created from `ADMIN_EMAIL` and `ADMIN_PASSWORD` on the first sign-in. After that, change the password under **Account**, or run `node scripts/set-password.js`.

**Rollback:** in Vercel, redeploy the previous build of both projects. The old data is still in the database.

## Optional

`CLOUDINARY_URL` stores uploads on Cloudinary. Without it they are stored in MongoDB (4 MB each at most). To upload PDFs to Cloudinary, enable PDF delivery in its security settings.

## To check after the first deploy

- Sign in at `/admin`.
- Send a test message through the contact form and confirm the email arrives.
- Open a project page, then `/sitemap.xml`.
- Sign-in attempts are limited per visitor address. Behind the Vercel forwarding rule, confirm that different visitors are not counted as one.
