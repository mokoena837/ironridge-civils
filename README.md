# Ironridge Civils

Full-stack website and operations portal for **Ironridge Civils (Pty) Ltd**, a fictional South African civil engineering and heavy construction contractor. Built with a clean charcoal, white, and safety orange design system, South African Rand (ZAR) pricing, and `+27` phone validation throughout.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Lucide Icons
- **Backend:** Node.js, Express (`server.ts`), Zod validation, Multer image uploads
- **Database:** PostgreSQL with Drizzle ORM (`src/db/schema.ts`)
- **Authentication:** Firebase Authentication (Google Sign-In) verified server-side with `firebase-admin`
- **Media Storage:** Uploaded JPG, PNG, and WebP images validated by magic bytes and stored in PostgreSQL (`media_assets`)

## Public Pages

- **Home (`/`)** — Hero viaduct showcase, key metrics (`R3.2B` delivered, `2.1M` injury-free hours), asymmetric engineering divisions grid, featured projects, safety section, and latest news
- **About (`/about`)** — Company overview, leadership team, ISO accreditations, CIDB 9CE / 8GB grading, and B-BBEE Level 1 details
- **Services (`/services` & `/services/:slug`)** — Civil engineering divisions with capability checklists and linked project case studies
- **Projects (`/projects` & `/projects/:slug`)** — Sector-filterable project portfolio with Rand contract values, scope, outcomes, and delivery metrics
- **Safety (`/safety`)** — Zero-harm HSE framework, critical risk controls, and audited indicators
- **Careers (`/careers`)** — Active job postings with a validated, spam-protected application modal
- **News (`/news` & `/news/:slug`)** — Category-filtered newsroom articles and milestone updates
- **Contact (`/contact`)** — Head office details (`Midrand, Gauteng`), WhatsApp quick-contact link, and message form
- **Request a Quote (`/quote`)** — Pre-selectable tender/quote form with ZAR budget bands, SA phone validation, and tracked reference codes

## Admin Portal (`/login` & `/admin`)

- Protected by Google Sign-In and server-side PostgreSQL role checks (`admin` vs `viewer`)
- Full add, edit, and delete workflows for **Projects**, **Services**, **News**, and **Jobs**
- Image upload field with file-type signature verification
- Manage **Quote Requests** (status updates + internal estimating notes), **Job Applications**, and **Contact Messages**
- **Team Access** panel to promote or demote user roles

## Security & Spam Protection

- Every `/api/admin/*` route verifies a Firebase ID token and checks the caller's `admin` role in PostgreSQL
- Public forms enforce Zod validation, South African phone format checks (`+27` or `0`), per-IP rate limiting, minimum fill-time checks, and honeypot fields
- All SQL queries use Drizzle ORM parameterized statements

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your PostgreSQL connection parameters (`SQL_HOST`, `SQL_USER`, `SQL_PASSWORD`, `SQL_DB_NAME`, `SQL_ADMIN_USER`, `SQL_ADMIN_PASSWORD`), optional `ADMIN_EMAILS`, and `VITE_WHATSAPP_NUMBER`.
3. Provide your Firebase web app config at `firebase-applet-config.json` (with Google Sign-In enabled in Firebase Auth).
4. Push the database schema:
   ```bash
   npx drizzle-kit push --config=src/db/drizzle.config.ts
   ```
5. Start the full-stack development server:
   ```bash
   npm run dev
   ```
   The app serves both the frontend and `/api/*` endpoints on `http://localhost:3000`. Sample South African services, projects, news, jobs, and demo submissions are seeded automatically on first load.

## Production Build & Deployment

```bash
npm run build
NODE_ENV=production npm start
```

Set your production `SQL_*`, `ADMIN_EMAILS`, and `VITE_WHATSAPP_NUMBER` environment variables on your host (e.g. Cloud Run, Render, or Railway), and add your deployed domain to **Firebase Auth → Settings → Authorized domains**.
