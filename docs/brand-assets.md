# LinkTag brand assets

## Current logo

- [`public/images/brand/linktag-logo.png`](../public/images/brand/linktag-logo.png) is the original supplied artwork.
- [`public/images/brand/linktag-logo-transparent.png`](../public/images/brand/linktag-logo-transparent.png) is the background-free version used in the app. The slanted oval, custom lettering, and two stars stay intact. The space inside the oval, including the letter counters, is transparent.
- [`src/components/BrandLogo.tsx`](../src/components/BrandLogo.tsx) renders the cutout through Next.js Image. Use dark ink on light surfaces and light ink on dark ones, including the green keychain and account panels.

Preserve the logo’s aspect ratio and check legibility at the smallest intended display size.

The cutout was made with the built-in ImageGen editor using the supplied PNG and transparent background enabled.

> Image edit / background removal for this exact supplied LinkTag logo PNG. Preserve the original black ink shapes precisely: the complete continuous slanted oval contour with its original tilt, thickness changes and aspect ratio, the exact custom LINKTAG lettering at the same positions, and both distinct four-point stars. Keep the original composition's very wide approximately 2.33:1 aspect and proportions, without stretching. Keep the oval complete with a very small transparent safety margin so nothing clips. Convert the light background to genuine zero-alpha transparency both outside AND inside the oval, including all gaps and letter counters. Keep the original black artwork as smooth black with clean anti-aliased alpha edges and no white fringe. Treat this as a background-only alpha cutout of an approved logo. No reinterpretation, tracing variation, lettering redesign, repositioning, crop that cuts into the oval, border change, shadow, or new marks. Output just the logo on real transparent PNG alpha, including transparency between every black element.

## Earlier artwork and browser icons

The earlier Linktag Pro mark came from the supplied JPEG `865699008_29160468626881282_1104724023584033359_n.jpg`. ImageGen removed the black backing to produce a transparent white cutout. The cutout and its contrast proof remain in [`public/images/brand/`](../public/images/brand/). The adaptive [SVG icon](../src/app/icon.svg) and [ICO fallback](../src/app/favicon.ico) also come from that earlier artwork.
