# CVForge

Build a clean, recruiter-friendly CV in minutes. Start from scratch, a sample, or an uploaded
PDF/DOCX, edit with a live A4 preview, switch between ten templates in one click, and download a
print-ready PDF.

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
- [Troubleshooting](#troubleshooting)
- [Scripts](#scripts)
- [Testing and quality gates](#testing-and-quality-gates)
- [Deployment](#deployment)
- [Extending the project](#extending-the-project)
- [Known limitations](#known-limitations)

## Features

- **Ten CV templates** that employers and applicant-tracking systems read easily: Minimal, Modern,
  Classic, Europass, Plain ATS, Executive, Timeline, Corporate, Academic and Technical.
- **Live editor** with an A4 preview, optional sections (languages, certifications, projects) and
  debounced autosave.
- **PDF export** through the browser's print pipeline, with template colours preserved.
- **Upload an existing CV** (PDF or DOCX, up to 5 MB). Details are extracted into your CV format;
  the original file is never stored.
- **Accounts**: sign up, sign in, change name and password, delete the account, and recover a
  forgotten password by email.
- **Responsive** from small phones to large desktops, with skeleton loaders instead of spinners and
  toast notifications for feedback.

## Tech stack

| Layer   | Technology                                                                                         |
| ------- | -------------------------------------------------------------------------------------------------- |
| Web     | Next.js 15 (App Router), React 19, MUI v6, TanStack Query v5, Axios, Sonner, lucide-react          |
| API     | NestJS 10, class-validator, `@nestjs/throttler`, Swagger, JWT (`@nestjs/jwt`), bcryptjs            |
| Data    | PostgreSQL (Neon), Prisma 6 with the `pg` driver adapter                                           |
| Email   | Nodemailer over SMTP (Brevo's free SMTP relay in production)                                       |
| Files   | `pdf-parse` and `mammoth` for text extraction on upload                                            |
| Tooling | Turborepo, pnpm workspaces, strict TypeScript, ESLint, Prettier, Husky, commitlint, GitHub Actions |
| Hosting | Vercel (web), Render (API), Neon (database)                                                        |

## Architecture

```mermaid
flowchart LR
  Browser["Browser<br/>Next.js app (Vercel)"] -- "REST + JWT<br/>/api/*" --> API["NestJS API (Render)"]
  API -- Prisma --> DB[("PostgreSQL (Neon)")]
  API -- "SMTP (port 2525)" --> Mail["SMTP relay<br/>Brevo"]
  Mail -. "reset link" .-> Browser
```

- The web app and the API share one set of TypeScript types (`@cvforge/types`), so a request or
  response shape is defined once.
- Every successful API response is wrapped as `{ success: true, data }`, and every failure as
  `{ success: false, statusCode, message, details? }`. The client turns failures into a single
  `ApiRequestError`.
- Authentication is a JWT stored in `localStorage` and sent as a `Bearer` token. A `401` on a
  signed-in session signs the user out.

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
│        ├─ mail/               email sending (Nodemailer / SMTP) and templates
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

`types` and `utils` are compiled to `dist/` because the API (CommonJS) imports them at runtime. `ui`
and `api-client` are used only by the web app, so Next.js transpiles them from source
(`transpilePackages`).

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

Route groups keep layouts separate: `(auth)` pages render their own slim header, and `(app)` pages
are wrapped in `RequireAuth` plus the app shell (sidebar and top bar).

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

- **`@cvforge/api-client`**: `services/*.service.ts` are plain functions that call the API;
  `hooks/*` wrap them in TanStack Query hooks (`useCvs`, `useChangePassword`, `useForgotPassword`,
  ...); `query-keys.ts` holds every cache key. Call
  `configureHttp({ baseURL, getToken, onUnauthorized })` once at startup (done in `providers.tsx`).
- **`@cvforge/ui`**:
  - `theme/`: brand tokens and the MUI theme.
  - `cv/`: `CvDocument` takes `data` and a `templateId` and renders the A4 sheet. Templates live in
    `cv/templates/`, `PrintStyles` hides everything except the sheet when printing, and `useFitZoom`
    scales the sheet to its container.
  - `landing/`, `dashboard/`, `shell/`, `motion/`, `feedback/`: building blocks, including the
    draggable infinite `Marquee`, the `AppShell`, `Reveal` animations and the `notify` toast helper.

### Frontend conventions

- Complete, copy-pasteable components; no `any` (ESLint error).
- API calls go through hooks. Components show failures with
  `notify.error(errorMessage(error, 'fallback'))`.
- Skeletons, not spinners, while loading.
- Validation messages appear as toasts, matching the rest of the app.
- Responsive by default: MUI breakpoints, `100dvh` layouts, no horizontal scrolling at 320 px.

## API reference

Base URL: `/api`. Interactive docs (Swagger UI) are served at `/docs`. Protected routes need
`Authorization: Bearer <token>`.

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

**Rate limits** (per IP): 100 requests/min overall; 10/min on sign-up, sign-in, password change,
reset and account deletion; 5/min on `forgot-password` and on uploads.

### Data model

`User` owns many `Cv`, `CvImport` and `PasswordResetToken` rows (all `ON DELETE CASCADE`). A CV's
content is a JSON document that follows the shared `CvData` type, which loosely follows the JSON
Resume schema.

## Getting started

**Prerequisites:** Node.js 20 or newer, pnpm 10 (`corepack enable`), and a PostgreSQL database (a
free [Neon](https://neon.tech) project works).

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

Without an email provider configured, the API prints the password-reset link in its console, so you
can try the whole flow locally.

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

> **Entering values in Render:** type each value as plain text, **without surrounding quote marks**.
> Render keeps quotes as part of the value, so `MAIL_FROM` entered as `"CVForge <you@gmail.com>"`
> breaks the sender address. Quotes are only correct in a local `.env` file.

### Web (`apps/web/.env.local`)

| Variable              | Description                                                       |
| --------------------- | ----------------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL` | API base URL, e.g. `http://localhost:4000/api` or your Render URL |

## Password reset and email

1. On **Sign in**, "Forgot password?" opens `/forgot-password`. The user enters their email.
2. The API stores a hashed, single-use token that expires after 1 hour and emails a link to
   `/reset-password?token=...`.
3. The user enters a new password twice, and is sent back to sign in.

Security properties:

- The response is identical whether or not the email has an account, and the email is sent in the
  background, so the form cannot be used to discover registered users.
- Only a SHA-256 hash of the token is stored. Requesting a new link replaces the previous one, and a
  link works once.
- At most one email per account per minute; the request endpoint is rate limited per IP.

### Sending email

The API sends through [Nodemailer](https://nodemailer.com) over SMTP. Without `SMTP_HOST`,
development prints the reset email (including the link) in the API console and production logs a
warning and sends nothing, so you can try the whole flow locally with no email account.

**Local development with Gmail** (optional): `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`,
`SMTP_SECURE=false`, `SMTP_USER` your address, `SMTP_PASS` a Google
[app password](https://myaccount.google.com/apppasswords), `MAIL_FROM` the same address.

**Production on Render's free plan.** Render blocks outbound SMTP on ports **25, 465 and 587** for
free services
([changelog](https://render.com/changelog/free-web-services-will-no-longer-allow-outbound-traffic-to-smtp-ports)).
That rules out Gmail's SMTP, which only offers 465 and 587. Use a provider that also accepts port
**2525**. Brevo's free SMTP relay does (300 emails a day, no domain needed):

1. Create a free account at [brevo.com](https://www.brevo.com) and verify a sender address (Senders,
   Domains & Dedicated IPs, then Senders). Brevo emails a confirmation link to that address.
2. Open <https://app.brevo.com/settings/keys/smtp>. Copy the **login** shown there and generate an
   **SMTP key** (not an API key). The key is shown once.
3. In Render, open the service, then Environment, and set (no quote marks):

| Variable      | Value                                               |
| ------------- | --------------------------------------------------- |
| `SMTP_HOST`   | `smtp-relay.brevo.com`                              |
| `SMTP_PORT`   | `2525`                                              |
| `SMTP_SECURE` | `false`                                             |
| `SMTP_USER`   | the login from step 2                               |
| `SMTP_PASS`   | the SMTP key from step 2                            |
| `MAIL_FROM`   | `CVForge <your-verified-sender@example.com>`        |
| `APP_URL`     | your website, e.g. `https://cvforge-dev.vercel.app` |

4. Save. Render redeploys. Request a reset and read the logs (next section).

Brevo replaces free-mail sender addresses (such as `@gmail.com`) with its own domain, because those
cannot be authenticated. Reset emails still send, but may land in the spam folder until you
authenticate a domain of your own. A paid Render instance also removes the SMTP port block.

### Reading the logs

Every reset request writes one line to the API log, with the address masked (`j***@gmail.com`), so
you can see what happened without opening your email provider.

| Log line                                                       | Meaning                                                              |
| -------------------------------------------------------------- | -------------------------------------------------------------------- |
| `no account, nothing sent`                                     | No user has that email. The browser still sees "sent" on purpose.    |
| `a link was sent less than a minute ago, nothing sent`         | The one-email-per-minute limit applied. Wait a minute and try again. |
| `Password reset link created for ..., sending email`           | The token was stored and the email is being sent.                    |
| `Email to ... accepted by smtp-relay.brevo.com:2525 (250 ...)` | The SMTP server accepted the email. Check the inbox and spam folder. |
| `Password reset email failed: ...`                             | Sending failed. See [Troubleshooting](#troubleshooting).             |
| `No SMTP server configured (set SMTP_HOST). Email not sent.`   | `SMTP_HOST` is missing in this environment.                          |

## Troubleshooting

| Symptom                                                                                | Cause and fix                                                                                                                                                      |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| "Check your email" appears but nothing arrives, and the log has no error               | Read the log lines in [Reading the logs](#reading-the-logs). Usually the email has no account, or the 60-second limit applied. Also check the spam folder.         |
| `Password reset email failed: Connection timeout` or `Could not reach the SMTP server` | The host blocks that SMTP port. On Render's free plan use `SMTP_PORT=2525` with Brevo (not Gmail on 587 or 465).                                                   |
| `451 4.0.0 Invalid from`                                                               | `MAIL_FROM` is missing, is not a sender verified in your provider, or was entered with quote marks in Render. Use `CVForge <verified@example.com>` with no quotes. |
| `535 Invalid login` / `EAUTH`                                                          | `SMTP_USER` or `SMTP_PASS` is wrong. For Brevo, use the SMTP login and an **SMTP key**, not an API key.                                                            |
| `500` on `/auth/forgot-password`, Prisma `P2021` in the log                            | The migration was not applied. Fix the Start Command (see [Deployment](#deployment)) or run `pnpm db:deploy`.                                                      |
| Brevo's Transactional logs are empty                                                   | The email never reached Brevo. The API log tells you why: no account, cooldown, or a connection failure.                                                           |
| First request after idle takes about 50 seconds                                        | Render's free instance was asleep. See the keep-alive note under Known limitations.                                                                                |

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

- **Unit tests** cover auth, password reset, mail sending, CV validation, upload parsing and
  extraction.
- **Git hooks** (Husky): `pre-commit` runs lint-staged (ESLint and Prettier on staged files),
  `commit-msg` enforces [Conventional Commits](https://www.conventionalcommits.org), and `pre-push`
  verifies the lockfile, typecheck and build.
- **CI** (`.github/workflows/ci.yml`) runs install, lint, typecheck, test and build on every push to
  `main` and on pull requests.

## Deployment

| Part     | Host   | Notes                                                                               |
| -------- | ------ | ----------------------------------------------------------------------------------- |
| Web      | Vercel | Next.js app in `apps/web`; set `NEXT_PUBLIC_API_URL` to the API's public `/api` URL |
| API      | Render | Start command must be `pnpm --filter @cvforge/api run start:prod` (see below)       |
| Database | Neon   | Use the pooled URL for `DATABASE_URL` and the direct URL for `DIRECT_URL`           |

**Migrations on Render's free plan.** The free plan has no Pre-Deploy Command, so migrations run as
part of the start command. In Render, Settings, then Deploy, set **Start Command** to:

```bash
pnpm --filter @cvforge/api run start:prod
```

which runs `prisma migrate deploy` and then starts the API. If it is set to `pnpm run start`
instead, new migrations are never applied and requests that use new tables fail with Prisma error
`P2021` ("table does not exist"). To apply a migration by hand, put your Neon URLs in
`apps/api/.env` and run `pnpm db:deploy`. `DIRECT_URL` must be Neon's direct connection (no
`-pooler`) for migrations to work.

`render.yaml` only applies if you create the service from a Blueprint. A service created by hand
uses the settings in the Render dashboard.

Set these API variables in the Render dashboard (values without quote marks): `DATABASE_URL`,
`DIRECT_URL`, `CORS_ORIGIN` (your Vercel URL), `JWT_SECRET`, and for email `APP_URL`, `SMTP_HOST`,
`SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` and `MAIL_FROM` (see
[Sending email](#sending-email)). Changing database models means committing the new migration
folder.

## Extending the project

**Add a template**

1. Add its id to `TemplateId` and `TEMPLATE_IDS` in `packages/types/src/cv.ts` (the API validates
   against this list).
2. Create `packages/ui/src/cv/templates/YourTemplate.tsx`.
3. Register it in `CvDocument.tsx` (`TEMPLATE_LABELS` and the `switch`) and describe it in
   `cv/templateInfo.ts`.
4. Optionally add it to the landing page list in `apps/web/src/features/landing/content.ts`.

**Add a feature (example: "tags")**

1. **Types**: add the shape in `packages/types/src`.
2. **API**: add a module, controller, service and DTOs under `apps/api/src`, register the module in
   `app.module.ts`, and add a Prisma migration if the schema changes.
3. **API client**: add a service, a query key and hooks in `packages/api-client`.
4. **Web**: add a folder in `apps/web/src/features` and a route in `app/`.

## Known limitations

- A JWT stays valid until it expires (7 days by default), even after a password change, reset or
  account deletion. A token version or a per-request user check would fix this.
- Render's free plan sleeps when idle. A keep-alive ping to `GET /api/health` every 5 minutes avoids
  cold starts.
- Multi-page CVs print with a zero page margin, so the second page sits flush to the paper edge.
- Email on Render's free plan depends on port 2525 being open and on a free SMTP relay. A sender on
  a free-mail domain (such as `@gmail.com`) is rewritten by Brevo and may go to spam; authenticating
  your own domain fixes that.
- There is no photo field yet (several European formats use one); it needs image storage.
