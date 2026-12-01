# Design System: LinkTag

## 1. Visual Theme & Atmosphere

LinkTag is a place for young creators to make and share personal pages. The workspace feels like an independent web zine: a quiet, compact index around real examples with distinct artwork, type and subject matter. Use medium density, asymmetric feature layouts and restrained motion. Creator artwork gets the largest visual area. The supplied slanted oval logo keeps its proportions and uses a transparent background. Render it dark on light surfaces and light on dark surfaces. Use its four-point star sparingly, such as on the featured profile credit.

## 2. Color Palette & Roles

| Role | Dark (default) | Light |
| --- | --- | --- |
| Zinc canvas | `#18181B` | `#F4F4F5` |
| Raised zinc surface | `#212124` | `#FFFFFF` |
| Recessed surface | `#27272A` | `#E8E8EB` |
| Primary ink | `#F4F4F5` | `#18181B` |
| Muted ink | `#A8A8B0` | `#595962` |
| Structural rule | `#36363B` | `#D8D8DE` |
| Workspace control outline | `#81818B` | `#71717A` |
| Workspace olive wash | `#2B3021` | `#E9EDD8` |
| Navigation artwork | `#777F55` | `#858D52` |
| Chartreuse accent | `#C9D574` | `#C9D574` |
| Focus outline | `#C9D574` | `#18181B` |

Chartreuse has dark ink (`#18181B`) and marks primary actions, selected filters and the active route. Hover on neutral surfaces uses recessed zinc. Neutral rules divide content. Darken outlined controls enough to visually distinguish their boundary. Profile and template artwork keep their individual palettes. Use a viewport-fixed olive wash behind the shared workspace. Keep the upper-right wash stronger and the lower-left wash softer. Let the zinc canvas show between them. Keep controls, cards that need separation, and menus on solid surfaces. Public profiles, full template previews, and account previews use their own backgrounds.

## 3. Typography Rules

Use the existing Space Grotesk for workspace headings and Outfit for text and controls. Home display type is `clamp(2.25rem, 4.5vw, 4rem)`, weight 700 with tight tracking. Page titles use 2–3.5 rem. Section headings use 1.25–1.625 rem. Body starts at 1 rem with 1.5 line height and prose capped at 65 characters. Credit text and navigation labels can be smaller. Profile renderers retain the creator’s own typography.

## 4. Component Stylings

- **Actions.** 44 px minimum tap area, 8 px corners and no decorative shadow. Primary actions use chartreuse. Secondary actions use zinc with a visible outline. Context links use neutral ink and an underline on hover. Keep a visible 2 px keyboard focus outline.
- **Profiles and templates.** Profile links are edge-to-edge crops of a creator’s work with the creator’s name and role below. Template links show actual page miniatures inset into flat 16:10 frames, with the design name and intended use below. Click anywhere in the entry. Use a single link per entry.
- **Search and filters.** Show an outlined, labeled search field with a neutral search action if the form needs one. Buttons wrap at phone widths. Selected filters use chartreuse and expose their pressed state. Keep the result count. For empty results, show a short explanation and a reset button. Use inline status for errors and an in-place skeleton if asynchronous content is introduced.
- **Account and sharing.** The Profile disclosure groups account and accessory actions with separators. Put theme switching at the end. Public-page sharing provides in-place feedback and a selectable link when needed.

## 5. Layout Principles

Use a 208 px sidebar on desktop and a content area capped at 1280 px. Use a 4/8/12/16/24/32 px spacing rhythm with larger gaps around features. At widths below 768 px or desktop heights of 520 px and under, use bottom navigation with room for the device safe area. Keep desktop navigation compact without internal scrolling. Fade the sidebar from zinc to olive and fill the open space above the Profile dropdown with two cropped, slanted ovals and a four-point star inspired by the logo. Hide the artwork below 640 px viewport height. Use a thin fading olive rule above the bottom navigation.

- **Home.** At left, display “One person. More than one page.” with a small inline crop of Jamie After Dark’s art. Put the crop below the headline on phones. Place one chartreuse action, **Choose a template**, below the short intro. Jamie After Dark’s illustrated gaming piece takes the right column as a linked feature, with a visible credit beneath the image. Search follows, then Campus Notes and Aperture page miniatures. Below 768 px, stack the content in document order.
- **Explore.** Use a simple title, search, wrapping filters and result count above a two-column index on wide screens. Keep one column through tablet widths when the sidebar leaves limited space. Artwork is framed flush to the edge. Show a clear reset state for empty results.
- **Templates.** Keep the index orderly with two columns on wide screens and one below 768 px. Use slightly inset miniatures as the visual cue for reusable designs. Full previews have a clear Back to templates link and one primary **Use template** button.
- **Draft editor.** Put labeled Content and Design tabs beside the live preview on desktop and above it on phones. Follow template uses the design’s own layout. Creative displays the ordered sections in a responsive stack. Keep decorative shapes in their own edge rows and put readable content on a solid surface over a background image.
- **Public profiles.** Use a narrow neutral action bar with **Back**, the LinkTag logo and sharing. Controls wrap in reading order on narrow phones. The creator page begins immediately below and retains its original layout and palette.

## 6. Motion & Interaction

Use 100–200 ms transform or opacity transitions with a weighty ease-out for buttons and disclosure. Reveal the featured artwork once with a 240 ms opacity and 4 px vertical transition. Keep other artwork steady while browsing. Disable those transitions and any smooth scrolling when reduced motion is requested.

## 7. Anti-Patterns

Skip neon glow, gradients on text or controls, pure black UI fills, decorative counters, repeated badges, centered Home hero layouts, and grids of three identical panels. Use local artwork and specific sample names instead of random remote placeholders. Avoid filler copy, emoji labels, custom cursors and overlapping text. Keep mobile layouts free of horizontal overflow.
