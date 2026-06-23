# Contact Form With Database And Email

Reference implementation for the hand-coded contact form tutorial.

This app starts from `code/templates/tutorial/nextjs-tailwind-shadcn/` and is intentionally scoped to one production-shaped feature: a Next.js contact form that validates input, saves a submission, sends a notification email, and shows the result in the UI.

## Current State

The form uses a real server action flow:

- shared Zod validation;
- Drizzle schema and Neon Postgres insert;
- Resend notification email;
- user-safe provider error mapping.

## Environment

Copy `.env.example` to `.env.local` when real provider validation is needed:

```bash
DATABASE_URL="postgresql://..."
RESEND_API_KEY="re_..."
CONTACT_EMAIL_TO="you@example.com"
CONTACT_EMAIL_FROM="Contact Form <onboarding@resend.dev>"
```

Do not commit real Neon or Resend credentials. The local smoke path is expected to show the safe save-failure message when `DATABASE_URL` is missing or still a placeholder.

## Commands

Install dependencies:

```bash
npm install
```

Run local validation:

```bash
npm run test
npm run smoke
npm run lint
npm run build
```

Push the schema only after real Neon credentials are configured:

```bash
npm run db:push
```

`npm run smoke` expects the app to be running locally. By default it opens `http://localhost:3001`; set `SMOKE_URL` to test a different URL.

## Credentialed Provider Proof

The following checks require real credentials and should be recorded only when configured:

- `npm run db:push` creates `contact_submissions` in Neon;
- a valid browser submission creates a row;
- Resend returns a provider id and the UI shows email status `sent`;
- a database-success/email-failure case updates the row to email status `failed`.

Current proof and caveats live in `research/builds/contact-form-db-email/validation-notes.md`.

## Scope

Included:

- first-screen contact form preview;
- name, email, topic, and message fields;
- pending, validation-error, success, and proof states;
- Zod validation, Drizzle schema, Neon insert, and Resend notification.

Excluded:

- auth;
- dashboards;
- deployment automation;
- CAPTCHA;
- production observability;
- queues or retries.
