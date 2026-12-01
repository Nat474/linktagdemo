# LinkTag demo validation

## Local smoke checklist

Run `npm run lint`, `npm run typecheck`, and `npm run build`. Serve the build with `npm start` on port 3002. Use a fresh browser session for the baseline and reload after changing settings to check persistence.

| Flow | Check |
| --- | --- |
| Discover a profile | Search from Home and confirm the query carries into Explore. Combine search with a category filter, try an empty result, and reset. Open a profile and use Back to return to the prior view. Open a public profile in a fresh tab and check that Back falls back to Explore when there is no prior history. |
| Create and edit a profile | Choose **Add profile** and filter by origin and audience. Open each design, choose **Use template**, and check that the correct editor opens directly. Edit a template-specific field and use **Preview my page**. Reopen the draft, then delete it and use Undo. |
| Navigate and manage the demo account | Open the profile dropdown on desktop and mobile. Check keyboard focus, Escape dismissal, and access to Settings, Keychains, Shop, Plans, and the sign-in preview. Confirm the desktop sidebar fits without its own scrollbar. |
| View and share seeded identities | Open Jamie’s Campus Notes and gaming pages from My Profiles. Check that public pages use their own layout and that Share or Copy link uses the canonical URL. Verify native sharing where available and the selectable-link fallback when sharing and clipboard access are unavailable. Unknown profile and template slugs should return 404. |
| Share a profile and manage tags | From My Profiles, open Campus Notes → Share & tags. Download both profile QR formats and confirm they still encode the seeded Campus Notes URL. Move the sample keychain to Jamie After Dark and confirm its preview scan, both profile counts, and the destination in Keychains. Create a demo tag, disable it, reload, and confirm its status persists. |

For visual changes, review Home, Explore, a template, and a public profile at desktop and phone widths, including a narrow 320 px viewport. Check that content fits without horizontal overflow, focus is visible, and the logo is legible in both themes. On Home, look for a specific page worth making or sharing in the first screen. At phone size, check that creator cards and reusable templates read as different things and that the sample identities feel distinct.

Test both Community samples and older drafts. At 320 px, upload and replace an image, refresh, unlock Creative, add text and a shape, and reorder sections. Check phone and desktop preview, keyboard access, contrast, and overflow. Verify that invalid links stay out of the page and failed image uploads keep the previous image. With browser storage blocked, verify the session-only warning.

## Pre-backend phone walkthrough

Run this with three to five target users in a fresh browser session on their own phones. Start on Home and say, “Make a page you’d send to a friend.” Let them choose where to begin. After they finish, ask them to refresh, find their draft, and open their page preview again.

Record where they pause or ask for help, whether they understand autosave and local preview, and what they expected to be able to add. Afterward, show Jamie After Dark alongside Campus Notes and ask when they would make a separate page. Review the notes before choosing the first backend fields and publishing states.

## Checks after deployment

The bundled QR targets `https://linktagdemo.vercel.app/p/jamie-park`.

1. Open the public URL in a private browser session.
2. Scan from a second screen or printed proof with a phone, including over mobile data.
3. Scan a finished physical keychain before manufacturing further samples.

## Historical baseline from 18 November 2026

The following results describe the production build validated on that date.

- TypeScript and ESLint passed; Next.js generated 28 static pages, including all nine public profiles and nine existing design previews.
- HTTP checks passed for 23 application, gallery, and profile routes, their titles and no-index metadata. `/` redirects to `/dashboard`; unknown profile and template slugs return 404.
- Public profiles have sharing controls without application navigation or template-preview framing. Fixed-palette profiles have no theme toggle; the original three retain it. There are no editable fields, forms, active contact links, booking, or playback actions.
- Explore filters returned 8 All, 1 Student, 3 Portfolio, 3 Business, and 1 Creator. Template filters returned 9, 2, 3, 3, and 1. Enter and Space activated filters in the browser; counts and pressed states updated.
- Browser navigation covered dashboard to keychain to Jamie’s public profile, public branding back to the dashboard, Explore, account overview, templates, a full preview, and its back link.
- Browser copy-link feedback and SVG downloading passed. Six isolated sharing-helper scenarios passed: native sharing, copying the canonical URL, absent capabilities, denied clipboard access, share cancellation, and native-share failure falling back to copying. The native operating-system share sheet was not used to send a message.
- An independent decoder (`jsQR`, used from the temporary npm cache, not added to the project) decoded both PNG and rasterized SVG QR assets to `https://linktagdemo.vercel.app/p/jamie-park`. Both images have fully opaque backgrounds. HTTP downloads returned the appropriate image content types.
- Captured dashboard, account overview, keychain, Explore, templates, Jamie’s public profile, and Mara’s public profile at 1440 × 900, 834 × 1112, and 390 × 844 in both themes. Reviewed representative desktop, tablet, and mobile views. No horizontal document overflow was detected across the 42 captures. Desktop image checks reported no broken images; the browser console had no warnings or errors.
- Confirmed that opening the cream/cobalt Campus Notes preview from a dark gallery keeps its fixed palette and that returning retains the dark application theme.
