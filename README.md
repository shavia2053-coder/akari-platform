# Akari 2.0 — student career portal

A responsive static web app preserving the previous Akari layout, with Supabase Auth and PostgreSQL persistence. Preview works without a backend. Sample opportunities are not real vacancies. LinkedIn search opens LinkedIn itself; no extraction or employer submission occurs.

## Deploy a private pilot
1. Create a Supabase project at https://supabase.com/dashboard. Open SQL Editor, paste and run `schema.sql` once in a new project. The table stores student state as JSONB scoped to the authenticated user's UUID using row-level security. It is a new backend, not a migration of akari_db.
2. In project Connect/API settings copy the project URL and **publishable key** (or legacy anon key). Put them into `config.js`. Never use a service-role or secret key.
3. Upload all files in this directory to a private GitHub repository (do not upload any secrets). In Vercel import the repo, use Other framework, no build command, root output directory. Deploy.
4. In Supabase Authentication → URL Configuration set Site URL to the HTTPS Vercel production URL and allow that exact URL with trailing slash for redirects. Enable email/password and email confirmation. Configure your own SMTP for reliable production verification/reset emails; configure password strength and auth rate limits. See https://supabase.com/docs/guides/auth and https://supabase.com/docs/guides/security/production-checklist.
5. Test registration, verification, login, password reset, logout and cross-device persistence with two separate test accounts. Verify account A cannot read or write B's row using the public client. Test mobile layout and accessibility. Complete the privacy notice, establish support/deletion and retention procedures, review security and accessibility, and replace illustrative opportunities with authorised real listings before promoting this as a public service.

## Preview
Run `python -m http.server 8000` in this directory and open http://localhost:8000. Click Open student preview. No real account is created; demo data persists only in the browser session. Cloud authentication requires config and schema setup. Do not enter personal data in preview.

## What is included
- Registration: name, university, major, year, email and password; login, logout, email verification and reset through Supabase.
- Original portal pages with sample opportunity matching, filtering, practice applications and deadline tracker.
- Ten interactive learning modules, each with a lesson, practice activity and three questions. All three must be correct and the activity acknowledged to unlock completion. Repeat attempts do not add points.
- Readiness score: rounded profile field completion contribution (max 40) plus six per distinct completed module (max 60). This is self-reported learning progress, not verified competence; client-managed scores can be altered and must not be used for hiring decisions.
- LinkedIn search links and user-entered external opportunity tracker (saved/applied/interview/offer/closed). Real-time feed and automatic application status updates are not included.

## Limitations and production work
No live Supabase credentials or Vercel account were available for end-to-end deployment testing. The state design uses one JSON document per account and last-write-wins, so concurrent device edits can overwrite each other. The original akari_db tables are not connected; a later migration should normalize profiles, opportunities, applications and learning completions. Real listings need a licensed feed or curated employer URLs; do not scrape LinkedIn. CV uploads, employer submissions, administration, server-verified learning assessments, account self-deletion and analytics are not implemented. Review dependency pinning, CSP, monitoring, backups and privacy compliance before public launch. The Supabase client is currently loaded from a CDN. The included privacy page is a pilot notice, not a completed legal policy.
