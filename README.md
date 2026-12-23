# Portfolio with admin panel

- `frontend/` React + Vite site. The admin panel is at `/admin`.
- `backend/` Express + MongoDB API.

## Setup (once)

1. Create a free MongoDB Atlas cluster and copy its connection string. Under Network Access, allow `0.0.0.0/0` (Vercel has no fixed IP).
2. Add these environment variables to the **backend** project on Vercel (see `backend/.env.example`):
   `MONGODB_URI`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `JWT_SECRET`.
   Keep the existing `USER` and `PASS` mail variables, or rename them to `MAIL_USER` and `MAIL_PASS`.
3. Deploy the backend first, then the frontend.
4. Open `https://<your-site>/admin` and sign in.

On the first request against an empty database, the content in `backend/seed.json` is imported.
After that the database is the source of truth; editing `seed.json` changes nothing.

`CLOUDINARY_URL` is optional. Without it, uploads are stored in MongoDB (max 4 MB each).
To upload PDFs to Cloudinary, enable PDF delivery in its security settings.

## Run locally

```
cd backend && npm install && copy .env.example .env   # fill it in
npm start
```

```
cd frontend && npm install && npm run dev
```

## What you can edit

| Admin menu | Controls |
| --- | --- |
| Page sections | Order, show/hide, headings, menu. Add new sections (type `custom`) |
| Currently working on | Current work, status, progress |
| News & updates | Latest news, newest first |
| Projects | Cards, filter tabs, featured projects |
| Skill groups, Resume entries, Testimonials | Their sections |
| Custom section cards | Content of your own sections |
| Site settings | Hero, about, contact, social links, resume PDF, footer, colours |
| Messages | Contact form inbox |

A section with no visible entries is hidden automatically.

## Adding a new field

Add it to `backend/lib/schema.js`. The admin form and validation pick it up; then show it in the matching component.

`frontend/public/content.json` is a fallback shown only if the API is unreachable and the visitor has no saved copy.
