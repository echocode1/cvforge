# CVForge

Build a clean, recruiter-friendly CV in minutes. Start from scratch, a sample, or an uploaded PDF/DOCX, edit with a live A4 preview, switch between ten templates in one click, and download a print-ready PDF.

[![CI](https://github.com/echocode1/cvforge/actions/workflows/ci.yml/badge.svg)](https://github.com/echocode1/cvforge/actions/workflows/ci.yml)
![Node](https://img.shields.io/badge/node-%E2%89%A5%2020-3c873a)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Repository structure](#repository-structure)
- [Frontend guide](#frontend-guide)
- [API reference](#api-reference)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Password reset and email](#password-reset-and-email)
- [Scripts](#scripts)
- [Testing and quality gates](#testing-and-quality-gates)
- [Deployment](#deployment)
- [Extending the project](#extending-the-project)
- [Known limitations](#known-limitations)

## Features

- **Ten CV templates** that employers and applicant-tracking systems read easily: Minimal, Modern, Classic, Europass, Plain ATS, Executive, Timeline, Corporate, Academic and Technical.
- **Live editor** with an A4 preview, optional sections (languages, certifications, projects) and debounced autosave.
- **PDF export** through the browser's print pipeline, with template colours preserved.
- **Upload an existing CV** (PDF or DOCX, up to 5 MB). Details are extracted into your CV format; the original file is never stored.
- **Accounts**: sign up, sign in, change name and password, delete the account, and recover a forgotten password by email.
- **Responsive** from small phones to large desktops, with skeleton loaders instead of spinners and toast notifications for feedback.

## Tech stack

| Layer   | Technology                                                                                         |
| ------- | -------------------------------------------------------------------------------------------------- |
| Web     | Next.js 15 (App Router), React 19, MUI v6, TanStack Query v5, Axios, Sonner, lucide-react          |
| API     | NestJS 10, class-validator, `@nestjs/throttler`, Swagger, JWT (`@nestjs/jwt`), bcryptjs            |
| Data    | PostgreSQL (Neon), Prisma 6 with the `pg` driver adapter                                           |
| Files   | `pdf-parse` and `mammoth` for text extraction on upload                                            |
| Tooling | Turborepo, pnpm workspaces, strict TypeScript, ESLint, Prettier, Husky, commitlint, GitHub Actions |
| Hosting | Vercel (web), Render (API), Neon (database)                                                        |

## Architecture

```mermaid
flowchart LR
  Browser["Browser<br/>Next.js app (Vercel)"] -- "REST + JWT<br/>/api/*" --> API["NestJS API (Render)"]
  API -- Prisma --> DB[("PostgreSQL (Neon)")]
  API -- "HTTPS" --> Mail["Email provider<br/>Resend or Brevo"]
  Mail -. "reset link" .-> Browser
```

- The web app and the API share one set of TypeScript types (`@cvforge/types`), so a request or response shape is defined once.
- Every successful API response is wrapped as `{ success: true, data }`, and every failure as `{ success: false, statusCode, message, details? }`. The client turns failures into a single `ApiRequestError`.
- Authentication is a JWT stored in `localStorage` and sent as a `Bearer` token. A `401` on a signed-in session signs the user out.

## Repository structure

```text
cvforge/
├─ apps/
│  ├─ web/                      Next.js frontend (see "Frontend guide")
│  └─ api/                      NestJS backend
│     ├─ prisma/                schema.prisma and SQL migrations
│     └─ src/
│        ├─ auth/               signup, login, account, password reset
│        ├─ cvs/                CV CRUD, validated against the shared CV shape
│        ├─ imports/            PDF/DOCX upload and text extraction
│        ├─ mail/               email sending (Resend / Brevo) and templates
│        ├─ health/             GET /api/health (keep-alive target)
│        ├─ common/             response wrapper and error filter
│        ├─ config/             environment validation
│        └─ prisma/             PrismaService and module
├─ packages/
│  ├─ types/                    shared types: CV model, auth, API envelopes   [compiled]
│  ├─ utils/                    shared helpers                                [compiled]
│  ├─ api-client/               Axios instance, services, hooks, query keys   [TS source]
│  └─ ui/                       theme, components and the ten CV templates    [TS source]
├─ .github/workflows/ci.yml     lint, typecheck, test and build on every push
├─ .husky/                      pre-commit, commit-msg and pre-push guards
├─ render.yaml                  Render Blueprint for the API
└─ turbo.json                   task pipeline
```

`types` and `utils` are compiled to `dist/` because the API (CommonJS) imports them at runtime. `ui` and `api-client` are used only by the web app, so Next.js transpiles them from source (`transpilePackages`).

## Frontend guide

### Routes

| Route              | Access    | Purpose                                                 |
| ------------------ | --------- | ------------------------------------------------------- |
| `/`                | public    | Landing page: hero, how it works, template marquee, FAQ |
| `/signup`          | public    | Create an account                                       |
| `/login`           | public    | Sign in, with a "Forgot password?" link                 |
| `/forgot-password` | public    | Request a password-reset email                          |
| `/reset-password`  | public    | Choose a new password from the emailed link (`?token=`) |
| `/dashboard`       | signed in | CV gallery: search, rename, duplicate, delete           |
| `/cvs/[id]`        | signed in | Editor with live preview, template picker, PDF export   |
| `/templates`       | signed in | Browse all templates and start a CV from one            |
| `/upload`          | signed in | Upload a PDF/DOCX and turn it into a CV                 |
| `/settings`        | signed in | Name, password and account deletion                     |

Route groups keep layouts separate: `(auth)` pages render their own slim header, and `(app)` pages are wrapped in `RequireAuth` plus the app shell (sidebar and top bar).

### `apps/web/src`

```text
app/
├─ layout.tsx                  fonts, metadata, <Providers>
├─ providers.tsx               MUI theme, TanStack Query, AuthProvider, toaster, HTTP config
├─ page.tsx                    landing page
├─ (auth)/                     login, signup, forgot-password, reset-password
└─ (app)/                      dashboard, cvs/[id], templates, upload, settings
   └─ layout.tsx               RequireAuth + AppLayout
features/                      one folder per product area; pages compose hooks and UI components
├─ auth/                       AuthProvider, RequireAuth, AuthHeader, AuthForm,
│                              AuthCard, ForgotPasswordPage, ResetPasswordPage
├─ landing/                    LandingPage and its copy (content.ts)
├─ dashboard/                  Dashboard, RenameDialog, DeleteDialog
├─ editor/                     EditorPage, CvEditor (autosave), TemplatePicker, sections, fields
├─ templates/                  TemplatesPage
├─ upload/                     UploadPage, ImportSummary, SavedDetails, skeletons
├─ settings/                   Profile, Password and DeleteAccount sections
└─ shell/                      AppLayout (navigation) and NewCvButton
lib/
├─ routes.ts                   every route path in one place (ROUTES)
├─ token.ts                    safe localStorage access for the JWT
└─ errors.ts                   errorMessage(): user-safe text for any failure
```

### Shared packages used by the frontend

- **`@cvforge/api-client`**: `services/*.service.ts` are plain functions that call the API; `hooks/*` wrap them in TanStack Query hooks (`useCvs`, `useChangePassword`, `useForgotPassword`, ...); `query-keys.ts` holds every cache key. Call `configureHttp({ baseURL, getToken, onUnauthorized })` once at startup (done in `providers.tsx`).
- **`@cvforge/ui`**:
  - `theme/`: brand tokens and the MUI theme.
  - `cv/`: `CvDocument` takes `data` and a `templateId` and renders the A4 sheet. Templates live in `cv/templates/`, `PrintStyles` hides everything except the sheet when printing, and `useFitZoom` scales the sheet to its container.
  - `landing/`, `dashboard/`, `shell/`, `motion/`, `feedback/`: building blocks, including the draggable infinite `Marquee`, the `AppShell`, `Reveal` animations and the `notify` toast helper.

### Frontend conventions

- Complete, copy-pasteable components; no `any` (ESLint error).
- API calls go through hooks. Components show failures with `notify.error(errorMessage(error, 'fallback'))`.
- Skeletons, not spinners, while loading.
- Validation messages appear as toasts, matching the rest of the app.
- Responsive by default: MUI breakpoints, `100dvh` layouts, no horizontal scrolling at 320 px.

## API reference

Base URL: `/api`. Interactive docs (Swagger UI) are served at `/docs`. Protected routes need `Authorization: Bearer <token>`.

| Method | Path                    | Auth | Description                                          |
| ------ | ----------------------- | ---- | ---------------------------------------------------- |
| GET    | `/health`               | no   | Liveness check                                       |
| POST   | `/auth/signup`          | no   | Create an account; returns a token and the user      |
| POST   | `/auth/login`           | no   | Sign in; returns a token and the user                |
| POST   | `/auth/forgot-password` | no   | Email a reset link. Always answers `{ sent: true }`  |
| POST   | `/auth/reset-password`  | no   | Set a new password using the emailed token           |
| GET    | `/auth/me`              | yes  | Current user                                         |
| PATCH  | `/auth/me`              | yes  | Update the display name                              |
| POST   | `/auth/change-password` | yes  | Change password (needs the current one)              |
| DELETE | `/auth/me`              | yes  | Delete the account and its CVs (needs the password)  |
| GET    | `/cvs`                  | yes  | List your CVs                                        |
| POST   | `/cvs`                  | yes  | Create a CV                                          |
| GET    | `/cvs/:id`              | yes  | Read a CV                                            |
| PATCH  | `/cvs/:id`              | yes  | Update title, template or content                    |
| DELETE | `/cvs/:id`              | yes  | Delete a CV                                          |
| GET    | `/imports`              | yes  | List saved upload extractions                        |
| POST   | `/imports`              | yes  | Upload a PDF/DOCX (multipart field `file`, max 5 MB) |
| DELETE | `/imports/:id`          | yes  | Delete a saved extraction                            |

**Rate limits** (per IP): 100 requests/min overall; 10/min on sign-up, sign-in, password change, reset and account deletion; 5/min on `forgot-password` and on uploads.

### Data model

`User` owns many `Cv`, `CvImport` and `PasswordResetToken` rows (all `ON DELETE CASCADE`). A CV's content is a JSON document that follows the shared `CvData` type, which loosely follows the JSON Resume schema.

## Getting started

**Prerequisites:** Node.js 20 or newer, pnpm 10 (`corepack enable`), and a PostgreSQL database (a free [Neon](https://neon.tech) project works).

```bash
git clone https://github.com/echocode1/cvforge.git
cd cvforge
pnpm install

cp apps/api/.env.example apps/api/.env        # then fill in DATABASE_URL and JWT_SECRET
cp apps/web/.env.example apps/web/.env.local

pnpm db:generate                              # generate the Prisma client
pnpm db:migrate                               # create the tables
pnpm dev                                      # web on :3000, API on :4000
```

Open <http://localhost:3000>. The API docs are at <http://localhost:4000/docs>.

Without an email provider configured, the API prints the password-reset link in its console, so you can try the whole flow locally.

## Environment variables

### API (`apps/api/.env`)

| Variable         | Required | Description                                                                   |
| ---------------- | -------- | ----------------------------------------------------------------------------- |
| `DATABASE_URL`   | yes      | Postgres connection string (Neon: the pooled one)                             |
| `DIRECT_URL`     | no       | Direct connection used for migrations (defaults to `DATABASE_URL`)            |
| `JWT_SECRET`     | yes      | At least 16 characters. Generate with `openssl rand -base64 32`               |
| `JWT_EXPIRES_IN` | no       | Token lifetime, default `7d`                                                  |
| `CORS_ORIGIN`    | no       | Allowed website origin(s), comma separated. Default `http://localhost:3000`   |
| `PORT`           | no       | Default `4000`                                                                |
| `APP_URL`        | no       | Public website URL used in reset emails. Defaults to the first `CORS_ORIGIN`  |
| `MAIL_FROM`      | no       | Sender allowed by your SMTP provider, e.g. `CVForge <you@example.com>`        |
| `SMTP_HOST`      | no       | SMTP server hostname, e.g. `smtp.gmail.com`                                   |
| `SMTP_PORT`      | no       | SMTP port, default `587`                                                      |
| `SMTP_SECURE`    | no       | Set `true` for implicit TLS (commonly port `465`); otherwise defaults `false` |
| `SMTP_USER`      | no       | SMTP username; set together with `SMTP_PASS`                                  |
| `SMTP_PASS`      | no       | SMTP password or app password                                                 |

### Web (`apps/web/.env.local`)

| Variable              | Description                                                       |
| --------------------- | ----------------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL` | API base URL, e.g. `http://localhost:4000/api` or your Render URL |

## Password reset and email

1. On **Sign in**, "Forgot password?" opens `/forgot-password`. The user enters their email.
2. The API stores a hashed, single-use token that expires after 1 hour and emails a link to `/reset-password?token=...`.
3. The user enters a new password twice, and is sent back to sign in.

Security properties:

- The response is identical whether or not the email has an account, and the email is sent in the background, so the form cannot be used to discover registered users.
- Only a SHA-256 hash of the token is stored. Requesting a new link replaces the previous one, and a link works once.
- At most one email per account per minute; the request endpoint is rate limited per IP.

The API sends through Nodemailer over SMTP. Configure the SMTP variables above with an account that can send mail, and set `MAIL_FROM` to an address that account is allowed to use. For Gmail, use `smtp.gmail.com`, port `587`, `SMTP_SECURE=false`, and a Google app password. **Render's free plan blocks outbound SMTP on ports 25, 465 and 587**, which rules out Gmail's SMTP (it only offers 465 and 587) from a free Render service. Use a provider that also accepts port 2525, such as Brevo's free SMTP relay: `SMTP_HOST=smtp-relay.brevo.com`, `SMTP_PORT=2525`, `SMTP_SECURE=false`, `SMTP_USER` set to your Brevo login email, `SMTP_PASS` set to a Brevo **SMTP key** (not an API key), and `MAIL_FROM` set to a sender you verified in Brevo. Gmail SMTP still works locally. A blocked port shows up in the API log as `Could not reach the SMTP server ... (ETIMEDOUT)`.

Brevo replaces free-mail sender addresses (such as `@gmail.com`) with its own domain, so reset emails still send but may land in spam until you authenticate a domain of your own.

If `SMTP_HOST` is unset, development logs the reset email and production logs a warning and sends nothing.

## Scripts

| Command                        | What it does                                           |
| ------------------------------ | ------------------------------------------------------ |
| `pnpm dev`                     | Run the web app and API (builds shared packages first) |
| `pnpm build`                   | Build everything                                       |
| `pnpm lint` / `pnpm typecheck` | ESLint and TypeScript across the workspace             |
| `pnpm test`                    | API unit tests (Jest)                                  |
| `pnpm format`                  | Prettier                                               |
| `pnpm db:generate`             | Generate the Prisma client                             |
| `pnpm db:migrate`              | Create and apply a migration in development            |
| `pnpm db:deploy`               | Apply existing migrations (production)                 |
| `pnpm db:studio`               | Open Prisma Studio                                     |

## Testing and quality gates

- **Unit tests** cover auth, password reset, mail sending, CV validation, upload parsing and extraction.
- **Git hooks** (Husky): `pre-commit` runs lint-staged (ESLint and Prettier on staged files), `commit-msg` enforces [Conventional Commits](https://www.conventionalcommits.org), and `pre-push` verifies the lockfile, typecheck and build.
- **CI** (`.github/workflows/ci.yml`) runs install, lint, typecheck, test and build on every push to `main` and on pull requests.

## Deployment

| Part     | Host   | Notes                                                                               |
| -------- | ------ | ----------------------------------------------------------------------------------- |
| Web      | Vercel | Next.js app in `apps/web`; set `NEXT_PUBLIC_API_URL` to the API's public `/api` URL |
| API      | Render | Blueprint in `render.yaml`; migrations run on start (`prisma migrate deploy`)       |
| Database | Neon   | Use the pooled URL for `DATABASE_URL` and the direct URL for `DIRECT_URL`           |

Set the API variables in the Render dashboard: `DATABASE_URL`, `DIRECT_URL`, `CORS_ORIGIN` (your Vercel URL), `JWT_SECRET`, and for email `APP_URL`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, and `MAIL_FROM`. Changing database models means committing the new migration folder; Render applies it on the next deploy.

## Extending the project

**Add a template**

1. Add its id to `TemplateId` and `TEMPLATE_IDS` in `packages/types/src/cv.ts` (the API validates against this list).
2. Create `packages/ui/src/cv/templates/YourTemplate.tsx`.
3. Register it in `CvDocument.tsx` (`TEMPLATE_LABELS` and the `switch`) and describe it in `cv/templateInfo.ts`.
4. Optionally add it to the landing page list in `apps/web/src/features/landing/content.ts`.

**Add a feature (example: "tags")**

1. **Types**: add the shape in `packages/types/src`.
2. **API**: add a module, controller, service and DTOs under `apps/api/src`, register the module in `app.module.ts`, and add a Prisma migration if the schema changes.
3. **API client**: add a service, a query key and hooks in `packages/api-client`.
4. **Web**: add a folder in `apps/web/src/features` and a route in `app/`.

## Known limitations

- A JWT stays valid until it expires (7 days by default), even after a password change, reset or account deletion. A token version or a per-request user check would fix this.
- Render's free plan sleeps when idle. A keep-alive ping to `GET /api/health` every 5 minutes avoids cold starts.
- Multi-page CVs print with a zero page margin, so the second page sits flush to the paper edge.
- There is no photo field yet (several European formats use one); it needs image storage.
