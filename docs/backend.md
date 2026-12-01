# LinkTag backend

Guests can still try every template in browser-local drafts. Email/password accounts use Supabase Auth, Postgres, and the private `linktag-media` Storage bucket. Access policies scope drafts, publications, tags, and upload paths to the account owner. The app uses a server-only secret to publish snapshots and check public links.

## Local setup

1. Install Node.js 24 and start Docker or Podman.
2. Run `npm ci` and `npx supabase@3.0.0 start` from the repository root. The CLI applies the committed migration to its local database.
3. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and server-only `SUPABASE_SECRET_KEY` in `.env.local` using the local CLI status values. See `.env.example`. Keep hosted credentials in a separate environment.
4. Run `npm run dev` and open [localhost:3002](http://localhost:3002). The local CLI status lists its mail inbox (Mailpit) and database connection for testing.
5. Run `psql "<local database URL>" -v ON_ERROR_STOP=1 -f supabase/tests/linktag_access.sql`. The test transaction rolls back its fixtures.

## Publishing and QR behavior

- Drafts and their uploads remain private. Publishing replaces the snapshot at the reserved `/p/<slug>` URL. Explore listing starts off and can change independently. Unpublishing or removing the profile makes the URL and any assigned tags unavailable. Restore brings back the private draft.
- The profile QR opens its permanent profile URL. The printable tag QR encodes a permanent `/t/<code>` URL. Each visit returns a temporary, uncached redirect if the tag and destination are active. Reassignment keeps the original code.
- QR downloads use the canonical `https://linktagdemo.vercel.app` origin in `src/data/demo.json`. PNG is 1536 px and SVG is suitable for print. Both use a four-module quiet zone, black on opaque white. Preserve the bundled Jamie Park files in `public/qr/`.
- Open **Share & tags** in **My Profiles** to get a profile QR or manage the tags attached to that profile. **Keychains** shows every tag and its assigned profile.
- Profile downloads are public while the profile is live. Tag downloads require the account that created the tag. Previously issued image URLs expire after one minute.

## Hosted release

1. Run the local tests and staging checks. Confirm email verification, recovery, opt-in browser draft and image import, conflicts across two sessions, and access from a second account.
2. Configure the hosted Supabase Site URL to the canonical app origin, enable email confirmation, set the password minimum to 8, and copy the confirmation and recovery templates from `supabase/templates/` into the Auth email settings. Set up SMTP for tester addresses outside the project's team. Add the app's exact callback URL to the redirect allowlist.
3. Set the production environment variables in Vercel. Apply the committed migration to the intended project and deploy the application.
4. Open the published profile in a signed-out window and download both QR formats. Scan the profile QR and a printed tag QR with iOS and Android. Reassign the tag and scan the same print, then disable it and confirm the unavailable response. Repeat after unpublishing the assigned profile.
