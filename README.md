# kryptiq Website

kryptiq is a company working in **AI, cyber law and security** — with
products and services, of which courses and certifications are one part.
This is **not** an edutech platform.

Built with **Next.js (App Router) + TypeScript + Tailwind CSS**.

## What's live

- **Home** — minimalist introduction to kryptiq with options for Products,
  Services, Courses, Certifications, Careers and Contact.
- **Products / Services** — "Coming soon" pages. Services names intended
  areas (AI security, cyber law, security consulting) as coming soon only;
  no product details are published yet.
- **About / Insights / FAQ / Security / Privacy / Terms** — company,
  articles, responsible-disclosure and policy pages (`/.well-known/security.txt`
  too).
- **Careers** — one open Intern position (unpaid, remote; cyber security /
  AI / development / deployment tracks), apply via careers@kryptiq.in.
- **Contact** — published addresses contact@, support@, sales@, careers@
  and security@kryptiq.in (ceo@/hr1@ are deliberately NOT published), plus
  an enquiry form whose messages land in the admin panel (Enquiries).
- **Courses** — one live course, **AI Security 101**, plus "more courses
  coming soon".
- **Certifications** — the AI Security 101 certificate, plus more coming soon.
- **Verify** — public certificate verification by signed code / QR link,
  linked from the header and footer. Certificates carry an expiry date
  (validity in months, set per certification in the admin panel; default
  12, 0 = no expiry). Verification shows the expiry and marks lapsed
  certificates EXPIRED; certificates issued before expiry existed verify
  as "no expiry".

## AI Security 101

Free and open to anyone — no login, no payment.

- **10 modules**, each with theory (objectives, sections, scenario, key
  takeaways) and a **5-question quiz** with instant feedback, explanations
  and retries. Progress and best scores are saved in the visitor's browser
  (`localStorage`) only.
- **Certificate exam**: the candidate first enters full name, email, contact
  number and organisation/college, with a declaration that the name should
  appear on the certificate as entered. Then **25 MCQs** covering all
  modules, shuffled per attempt, **no negative marking**, **no timer**,
  **pass mark 80% (20/25)**. The exam is not locked behind module
  completion, though completing the modules first is recommended.
- **Certificate**: issued **only on passing**. Automatically generated PDF
  (landscape, kryptiq branding) with candidate name, organisation/college,
  course, marks (score and percentage), date, unique certificate ID, QR code
  and a signed verification code.
- **Verification**: `/verify` validates a pasted code (or the QR link) and
  shows the certificate details. Tampered codes are rejected.

### Exam/certificate security design

- Final-exam questions are served **without answers**; scoring is
  **server-side** and the answer key lives only in
  `src/lib/exam-questions.server.ts` (never import it from client code).
- Candidate details are validated on the server as well as the client.
- Certificate tokens are HMAC-SHA256 signed
  (`src/lib/certificate.server.ts`) using `CERTIFICATE_SIGNING_SECRET`.
  The signed payload contains only name, organisation, marks, date and
  certificate ID — **never email or contact number**.

### Exam records

Every submitted attempt (pass or fail) is saved: time, name, email, contact,
organisation, course, score and certificate ID. No login is needed to take the
exam.

- With `DATABASE_URL` set, records go to Postgres (table `exam_records`).
  Use this on Vercel or any host without a persistent disk.
- Without it, records go to `data/exam-records.jsonl`. Back this file up.
- Set `ADMIN_PASSWORD`, then use the admin panel (below) or open
  `/api/records` (username `admin`) to download a CSV. Use HTTPS in
  production.
- This is personal data: publish a privacy notice and a way to request
  deletion before launch.

### Known limitations

- Unlimited retakes are possible (no accounts or attempt limits).
- Candidate identity is not checked.

## Run it locally (VS Code)

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Then open http://localhost:3000

Other scripts:

```bash
npm run build      # production build
npm run start      # serve the production build
npm run lint       # ESLint
npm run typecheck  # TypeScript check
```

## Environment variables

See `.env.example`.

- `NEXT_PUBLIC_SITE_URL` — public URL for canonical links, sitemap, social
  previews and the verification link printed on certificates.
- `CERTIFICATE_SIGNING_SECRET` — **required in production**. Long random
  secret (`openssl rand -hex 32`). If unset, a public development fallback
  is used, the server logs a warning, and certificates can be forged.
  Rotating the secret invalidates previously issued verification codes, so
  set it once, before launch, and keep it safe.
- `ADMIN_PASSWORD` — **required for the admin panel**. Password for the
  bootstrap superadmin (username `admin`) and the `/api/records` CSV.
- `ADMIN_SESSION_SECRET` — optional. Signs admin session cookies. If unset,
  `CERTIFICATE_SIGNING_SECRET` (then `ADMIN_PASSWORD`) is used instead.
- `ADMIN_SECRET_PATH` — optional but recommended. Moves the admin panel
  from the guessable `/admin` to a private path: set it to e.g.
  `console-7f3ka9` and the panel lives at `/console-7f3ka9/...` while
  `/admin` and `/api/admin` return 404. Unset = panel stays at `/admin`.
  Keep the value private, bookmark the new address, and redeploy after
  changing it. (Hiding the path is not a substitute for 2FA below.)
- `DATABASE_URL` — Postgres for exam records **and** admin-managed content.
  Required on Vercel/serverless; without it both fall back to files in
  `data/` (or `KRYPTIQ_DATA_DIR`), which need a persistent disk.

## Editing content

Day-to-day content is managed in the **admin panel** (next section) — no
code edit or redeploy needed. The files below are only the initial seed:

- `src/data/modules.ts` — AI Security 101 modules (seed for first run).
- `src/lib/exam-questions.server.ts` — AI Security 101 exam bank (seed).
- `src/data/site.ts` — site name, description, navigation.

Do not add claims of external accreditation, clients, partnerships or
statistics unless they are formally true. The governance/cyber-law module is
general educational information, not legal advice.

## Deployment

Any Node host or Vercel-style platform works:

```bash
npm run build
npm run start
```

Set the environment variables in the hosting dashboard before launch.

## Pre-launch checklist

- [ ] Set `CERTIFICATE_SIGNING_SECRET` (long random value) in production.
- [ ] Set `NEXT_PUBLIC_SITE_URL` to the real domain.
- [ ] Review module content and exam questions for accuracy and tone.
- [ ] Set `ADMIN_PASSWORD`, and `DATABASE_URL` if the host has no persistent disk.
- [ ] Confirm certificate wording/design and who signs off on it.
- [ ] Add real Products/Services content when ready — until then they
      correctly say "Coming soon".
- [ ] Set `ADMIN_SECRET_PATH` to a private value, redeploy, and bookmark
      the new panel address.
- [ ] Sign in and enrol 2-step verification (Security / 2FA in the panel)
      for every admin account.
## Admin panel

Open **`/admin`** (or your secret path, if `ADMIN_SECRET_PATH` is set) and
sign in. The bootstrap superadmin is username
`admin` with the `ADMIN_PASSWORD` environment variable as its password —
the same password that already protects `/api/records`, so no new secret
is needed to start. Sessions are signed, httpOnly cookies (12 hours),
login attempts are rate-limited (5 failures lock the account from that
connection for 30 minutes), and every admin page and API checks the
signed-in role on the server.

### 2-step verification (TOTP)

Each admin account (including the bootstrap `admin`) can enrol an
authenticator app under **Security / 2FA**: scan the QR code, confirm with
a 6-digit code, and from then on sign-in needs password + code. It is
optional per user but strongly prompted (dashboard banner while off).
Secrets are stored AES-256-GCM encrypted in the store. If someone loses
their authenticator, a superadmin resets their 2FA under **Admin users**
(Reset 2FA) and they re-enrol. Note: rotating `ADMIN_SESSION_SECRET` /
`CERTIFICATE_SIGNING_SECRET` / `ADMIN_PASSWORD` changes the encryption key,
so enrolled 2FA secrets would need resetting afterwards.

### Roles

- **superadmin** — everything, including admin users, certificate
  revocation and the audit log.
- **editor** — courses, certifications and site settings; can view
  participants and issued certificates.
- **viewer** — read-only.

Create more users under **Admin users** (superadmin only). Passwords are
stored scrypt-hashed; disabling a user or changing a role takes effect
immediately. The bootstrap `admin` account always works via the env var,
so you cannot lock yourself out — rotate it by changing `ADMIN_PASSWORD`
in the hosting dashboard and redeploying.

### What you can do

- **Dashboard** — total attempts, unique participants, passed/failed,
  pass rate, certificates issued, recent attempts.
- **Participants** — everyone who took a test, passed or failed: name,
  email, contact, organisation/college, course, score, result, date and
  certificate ID. Search, filter by result/course, export CSV. The old
  `/api/records` CSV download still works too.
- **Courses** — add a course with the **+ New course** button: fill title,
  slug, summary, level, duration, mode, pass mark and certificate title,
  then write modules and exam questions in the JSON editors (templates
  are pre-filled; **+ Add module/question template** appends more).
  Reorder modules by moving their JSON blocks — numbering is automatic.
  Set status to **Published** and save: the course page, module pages and
  exam appear on the public site immediately. Drafts stay hidden.
  Validation errors are listed and nothing invalid is saved.
- **Certifications** — create a certification, link it to a course, publish
  it; it appears on the public Certifications page and candidates earn it
  by passing that course's exam. Set **validity in months** here (default
  12, 0 = no expiry): the expiry date is printed on new certificates,
  embedded in the signed code, and shown on verification.
- **Enquiries** — contact-form messages (editor and above): read/unread,
  delete, reply by email from the right kryptiq mailbox. Nothing is
  emailed automatically.
- **Security / 2FA** — enrol/disable authenticator-app 2-step verification
  for your own account and see whether the secret panel path is on.
- **Issued certificates** — every issued certificate with marks and date.
  A superadmin can **revoke** one: its verification code then fails at
  `/verify` and the PDF download is blocked, even though the signed PDF
  itself cannot be un-issued. Revocation can be undone with Restore.
- **Site settings** — switch Products/Services between Coming soon and
  Live, with page text for the live version. (Careers and Contact are
  live pages in code now.)
- **Audit log** — sign-ins and admin changes (superadmin only).

### How content storage and seeding work

Admin-managed content (courses, modules, exam questions, certifications,
admin users, settings, revoked certificate IDs, audit log) is one JSON
document stored in Postgres table `kryptiq_store`, created automatically
on first use. Without `DATABASE_URL` it falls back to `data/store.json`.

On the very first run the store is **seeded** from the AI Security 101
content in code (10 modules, 25 exam questions, 80% pass mark, one
certification). After that the store is authoritative: seeding never runs
again and never overwrites admin edits, including across redeploys.
Existing `exam_records` are not touched. To reset content to the seed,
delete the `kryptiq_store` row (or `data/store.json`) — this also removes
admin users, settings, revocations and the audit log, so export anything
you need first.

### Deployment / migration notes

No manual migration: deploy the code, and the first request creates
`kryptiq_store` and seeds it. `DATABASE_URL`, `ADMIN_PASSWORD` and
`CERTIFICATE_SIGNING_SECRET` must already be set (they are, in
production); `ADMIN_SESSION_SECRET` is optional. Back up the Neon
database as usual — it now holds participant records and all site
content.

For the features update specifically, at deploy time:

1. (Optional, before or after deploy) Set `ADMIN_SECRET_PATH` in Vercel
   to a private value such as `console-<random>` and redeploy. The panel
   moves to `https://kryptiq.in/<value>/`; `/admin` starts returning 404.
   Until you set it, `/admin` keeps working exactly as today.
2. Set `NEXT_PUBLIC_SITE_URL=https://kryptiq.in` if not already set, so
   certificate QR codes point at the real domain.
3. Existing production store is upgraded in place on first request:
   enquiries list starts empty and the existing certification gains the
   default 12-month validity for newly issued certificates (already-issued
   certificates keep verifying, with no expiry). No data is deleted.
4. Sign in, open **Security / 2FA**, and enrol your authenticator app.
   Do the same for any other admin users.
5. Check **Certifications** in the panel and adjust validity months if
   12 is not what you want.
