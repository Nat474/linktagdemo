# Repository Guidelines

## Product and Design Direction

LinkTag helps young creators express different sides of themselves through personal pages they can share by link or QR. Lead with creator pages and reusable templates. Keep tags and accessories optional and group account, appearance, and shop actions in the profile dropdown. Keep the desktop sidebar compact enough to fit without its own scrollbar.

Give each example a distinct point of view through its content, typography, palette, and artwork. Draw from independent personal sites, zines, and LinkTag’s own oval-and-stars logo. Make the difference between a creator profile and a reusable template clear at a glance. Use the supplied [brand asset](docs/brand-assets.md). Follow the [design system](DESIGN.md). See the [LinkTag proposal](https://docs.google.com/document/d/1GSeWc8OF072srGju8Jy18RPOzlH3oUl_mfmnxzSwFjU/edit).

## Project Structure and Demo Scope

- `src/app/` holds Next.js routes and CSS. Public pages are under `src/app/p/`.
- `src/components/` holds shared UI, `demo/` holds workspace components, and `designs/` holds profile renderers. Shared helpers live in `src/lib/`.
- `src/data/` holds fixtures, the template registry, and QR configuration. Keep seeded public slugs in `directory.ts`. Images live in `public/images/` and generated QR artwork lives in `public/qr/`.
- `supabase/` holds the schema migration, email templates, and SQL access tests. See [backend setup](docs/backend.md).

Keep guest workflows self-contained with browser-local state. Signed-in creators own their Supabase drafts and media. Publish separate snapshots and resolve printable tags at scan time. Preserve seeded URLs and the canonical QR destination.

## Development Commands

Use Node.js 24. Run commands from the repository root.

- `npm ci` installs locked dependencies.
- `npm run dev` serves the development app on port 3002.
- `npm run lint` runs ESLint. `npm run typecheck` checks TypeScript.
- `npm run build` builds for production. `npm start` serves that build on port 3002.
- `npm run generate:qr` regenerates both QR formats after changes to the canonical origin or profile slug in `src/data/demo.json`.

## Coding Style

Use strict TypeScript, two spaces, double-quoted imports, and semicolons. Use PascalCase for components, camelCase for helpers, and lowercase kebab-case for slugs. Reuse existing fixtures and renderers.

## Validation and Pull Requests

Run lint, typecheck, and build. For backend changes, run the SQL access tests and check the signed-in flows. Follow the [smoke checklist](docs/demo-validation.md) on desktop and mobile. Check that the first screen shows an example worth creating or sharing.

Use short, imperative commit subjects. Summarize user-visible changes and checks in the PR, link the issue when available, and attach screenshots for visual changes.
