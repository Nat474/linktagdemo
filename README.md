# LinkTag demo

LinkTag is a creative identity platform for people who want a personal page for each side of their life. This demo lets you browse fictional profiles, try a template, and share a published sample by link or QR. A custom keychain is an optional way to carry a profile offline.

Guests can use the demo without environment variables. It opens with Jamie Park’s sample account, Campus Notes, Jamie After Dark, and the unlisted Doom Files fan profile. With Supabase configured, signed-in users can save private drafts, publish snapshots, and create printable QR tags. See the [backend setup](docs/backend.md).

## Run locally

Use Node.js 24 and npm. Run from the repository root.

```sh
npm ci
npm run dev
```

Open [localhost:3002](http://localhost:3002).

```sh
npm run lint
npm run typecheck
npm run build
npm start
```

The first build needs internet access to fetch fonts through `next/font`. The app serves the bundled fonts and images locally.

## Try the demo

1. Search from Home or open Explore, then filter by audience. Open a creator’s profile, try Share or Copy link, and use Back to return to browsing.
2. Choose **Add profile** from My Profiles. Preview a template and choose **Use template** to open a new draft directly. Edit its labeled fields in **Content**, adjust its look in **Design**, or unlock **Creative** for section layout controls. Open **Preview my page** to see the draft locally.
3. Open **Share & tags** on either sample profile to copy its link, download its QR, or try creating and moving a demo tag. **Keychains** in the account menu lists every tag and the profile it opens.

| Route | Purpose |
| --- | --- |
| `/dashboard` | Home, with profile search, featured profiles, and templates |
| `/explore` | Search and filter eight fictional profiles outside Jamie’s account |
| `/templates` and `/templates/[template]` | Browse nine built-in designs and two fictional Community samples |
| `/dashboard/profile` | Profiles and their connected-tag counts |
| `/dashboard/profile/[profileId]/share` | Profile sharing and connected tags |
| `/dashboard/editor` | Browser-local Content and Design editor and page preview |
| `/p/[slug]` | Public profile with Back and share controls |
| `/dashboard/keychain` | Tag overview with links to the assigned profiles |
| `/shop` and `/shop/keychain` | Cosmetics and a custom keychain order preview |
| `/dashboard/settings` and `/dashboard/plans` | Demo preferences, reset, and proposed plan tiers |
| `/sign-in` and `/sign-up` | Email and password forms with a guest entry link |
| `/forgot-password` | Email password recovery |
| `/t/[code]` | Resolves a printable tag to its current published profile |

Drafts, simulated tag settings, and the theme use browser storage when available. Uploaded images use IndexedDB in the same browser. The theme starts in dark mode. Drafts autosave and appear in a local preview. Signed-in accounts can publish profiles and create printable tags when the backend is configured. Shop checkout is a preview. Contact, booking, playback, and contact-card actions in sample content are presentational.

Share uses native sharing where available and can fall back to the clipboard or a selectable link. Public pages are static seeded examples. Their slugs are `jamie-park`, `jamie-after-dark`, `noah-chen`, `elena-rossi`, `sunday-cafe`, `jordan-brooks`, `luna-vale`, `mara-ellis`, `alex-morgan`, and `goodkind-studio`. Unknown profile and template slugs return 404.

## QR artwork

[`src/data/demo.json`](src/data/demo.json) defines the canonical origin, default profile slug, and sample keychain ID. The bundled QR opens [Jamie’s Campus Notes profile](https://linktagdemo.vercel.app/p/jamie-park). Changing the simulated assignment affects **Preview scan** inside the demo. The downloadable PNG and SVG both keep the configured canonical destination.

When the canonical origin or default profile slug changes, regenerate the QR files.

```sh
npm run generate:qr
```

Run `npm run generate:qr -- jamie-doom` to regenerate the Doom Files QR. The generator writes an SVG and a 1536 px PNG to [`public/qr/`](public/qr/). Both use black modules, an opaque white background, a four-module quiet zone, and level M error correction. Follow the [deployment scan checks](docs/demo-validation.md#checks-after-deployment) before using the artwork on a physical sample.

## Template previews

The gallery filters include All, Student, Portfolio, Business, and Creator. Each design uses fictional sample content.

| Design | Preview | Audience | Style |
| --- | --- | --- | --- |
| Campus Notes | `/templates/campus-notes` | Student, University | Notebook, cream and cobalt |
| Stack | `/templates/stack` | Portfolio, Developer | Technical, graphite and mint |
| Aperture | `/templates/aperture` | Portfolio, Photographer | Editorial, ivory and charcoal |
| Sunday Café | `/templates/sunday-cafe` | Business, Café | Neighborhood, cream and terracotta |
| Momentum | `/templates/momentum` | Business, Fitness Coach | Bold, off-white and orange |
| After Hours | `/templates/after-hours` | Creator, Musician | Expressive, midnight and pink |
| Portfolio | `/templates/portfolio` | Portfolio, Designer | Original LinkTag green |
| Student | `/templates/student` | Student, Early Career | Original LinkTag green |
| Business | `/templates/business` | Business, Studio | Original LinkTag green |

The six named designs use fixed palettes. Portfolio, Student, and Business follow the selected theme. The [template registry](src/data/templates.ts) and [profile directory](src/data/directory.ts) connect previews to stable public slugs. Sample content lives in [`src/data/`](src/data/), including the [original portfolio fixture](src/data/profile.ts). See the [sample photography notes](docs/template-assets.md) for asset provenance.

## Contributor resources

- [Repository guidelines](AGENTS.md) cover scope, design direction, and coding conventions.
- [Brand assets](docs/brand-assets.md) identify the final supplied logo and where it appears.
- [Demo validation](docs/demo-validation.md) covers desktop, mobile, and deployed QR checks.

To move the demo, copy the repository source, including `public/`, `scripts/`, the lockfile, and project configuration. Reinstall dependencies with `npm ci`.
