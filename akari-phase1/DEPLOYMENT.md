# Akari — Phase 1 upgrade

This is an **upgrade** for the existing GitHub / Vercel deployment, based on the saved Akari 2.0 ZIP (version 2). It does not replace your existing Supabase account or configuration. If you have made changes to app.js, style.css or index.html since that build, compare/merge them first instead of overwriting.

## 1. Restore account connectivity (before changing code)
- Open your existing Supabase project and confirm it is active. Restore/resume if paused. Do not create a new project.
- Compare the project URL and public publishable key with the existing deployed config.js. Never use a secret/service-role key.
- Check Authentication → URL Configuration: Site URL https://akari-platform.vercel.app and redirect URL https://akari-platform.vercel.app/ (use your actual production domain).
- Keep email confirmation enabled for a real pilot. Configure production SMTP before inviting students outside your project team. Test signup, verification, login and reset. A browser "Failed to fetch" is a network/service/configuration error; this patch improves the message, but does not restore a paused database or fix incorrect settings automatically.

## 2. Upgrade files
In the EXISTING GitHub repository, back up the current commit first or create a branch. Upload these four files (repository root): index.html, app.js, style.css, phase1.js. Replace existing files and add phase1.js. Keep config.js, academy.js, privacy.html and the original schema.sql unchanged. No new environment variable is required.
Test in a Vercel preview deployment before merging into main. Vercel redeploys the production branch when you merge/commit. Roll back to the prior deployment if anything fails.

## 3. Database
Back up existing data first. In the existing Supabase SQL Editor, paste/run phase1-security.sql, not the original schema.sql. The migration reasserts read/write isolation and aborts if it finds unexpected custom policies. It preserves all records; it does not normalize the JSON-based database. Do not upload the SQL file to the public website. Test two separate test accounts with distinct records; verify that signed-out clients and account A cannot read/update account B's state. No real data should be used in a test.

## 4. Test before sharing
- Public homepage → Sign in, Create account, Forgot password and student preview.
- Try onboarding (sample profile); new real accounts answer four questions before entering their dashboard. Existing accounts with saved preferences skip onboarding. Year-specific pathways and profile initials update.
- Edit profile, save an opportunity, complete a learning module and verify across devices using an authenticated test account.
- Disconnect network temporarily while saving, confirm Not synced — retry, reconnect and retry; verify record in Supabase.
- Test on phone/tablet, including sidebar, keyboard navigation, error messages, and quiz dialogs.
- Verify signup, email links and password reset with a real test email; no actual test account was created by this build.
- Review privacy notice and acceptance before public registrations. Keep sample listings labelled.

## Test evidence / limitations
Node syntax checks, mocked DOM and Supabase account-state tests passed. A real Chromium browser launch failed in the build environment, so visual/mobile, actual email delivery, database migration, RLS behavior and deployed authentication still need testing. The API and account database are not accessed or changed by this package. Existing app saves still use a single JSON document per account with last-write-wins across concurrent devices. The upgrade intentionally does not implement public account deletion, real listings, normalized tables, admin controls, production email setup, or the Phase 2 tracker.
