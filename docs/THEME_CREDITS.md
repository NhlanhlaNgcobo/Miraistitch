# Storefront theme credits

The 15 storefront themes in `app/src/lib/demo/themes.ts` are data: colours, a font pairing, corner radii and a layout recipe. No code or markup was copied from the projects below. Their colour and type values were adapted, and the projects are credited here and in the theme gallery. The layout recipes and their CSS (`app/src/components/storefront/storefront.css`, "Theme layouts") are Mirai-Stitch's own.

## What a theme controls

| Part | Options |
|---|---|
| Header | classic, centred, masthead (big centred name, menu row below), minimal ("Menu" and "Bag (0)" as words), floating bar |
| Announcement | static bar, moving ticker |
| Hero | side-by-side, full photo, editorial (huge headline, wide photo), card over photo, big type with a moving product strip, three-photo collage |
| Products | grid, swipe carousel, bento (first product large) |
| Product cards | classic, overlay (name and price on a pill), boxed (with a "View product" button), minimal (small capitals), polaroid (framed and tilted) |
| Collections | photo tiles, round "story" circles, wide banners |
| Picture and words | side by side, overlapping card, full-bleed photo, centred |
| Reviews | large quotes, cards (swipe on phones), moving marquee |
| Email sign-up | inline, coloured panel, split |
| Footer | dark, columns (shop links and buying info), giant store-name wordmark |
| Buttons | pill, square capitals, outline, arrow link, bold shadow, glow with shine |
| Motion | calm fades, rise on scroll, slow zoom, slide in, bouncy |
| Phone bar | some themes add a sticky "Shop all products" bar on phones |

Motion uses CSS scroll-driven animations where the browser supports them. In other browsers the page shows without them, and all motion is off for visitors who ask for reduced motion.

## Where each theme comes from

| Theme | Based on | Licence |
|---|---|---|
| Thread | Mirai-Stitch original | |
| Commerce | [Vercel Commerce](https://github.com/vercel/commerce): neutral palette, Geist type, pill-shaped blue button | MIT |
| Studio | [Medusa Next.js starter](https://github.com/medusajs/nextjs-starter-medusa): centred uppercase store name, Inter, white space | MIT |
| Retro, Monochrome (Lofi), Cupcake, Emerald, Autumn, Coffee, Nord, Luxury, Caramel (Caramellatte), Corporate, Silk, Sunset | [daisyUI](https://github.com/saadeghi/daisyui) theme palettes (`packages/daisyui/src/themes/*.css`), converted from OKLCH to hex | MIT |

Changes from the originals:
- Secondary text, borders and tints are mixed from each palette's base colours, then darkened until secondary text reaches at least 4.5:1 contrast.
- Corporate's blue was darkened from `#0082ce` to `#0071b5`, so white text on it passes 4.5:1.
- Footer colours come from each palette's neutral pair.

Not used: Shopify's Dawn theme. Its licence only permits themes for Shopify's own platform.

## Fonts

Self-hosted from [Fontsource](https://github.com/fontsource/font-files) (`app/public/fonts/themes/`). All are under the SIL Open Font License 1.1, and each font's licence file sits next to it.

Geist, Inter, DM Sans, Nunito, Fraunces, Playfair Display, DM Serif Display, Space Grotesk, IBM Plex Mono. Cormorant and Hanken Grotesk were already in the project.

## Licence notices

### daisyUI

```
MIT License

Copyright (c) 2020 Pouya Saadeghi

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### Vercel Commerce

```
The MIT License (MIT)

Copyright (c) 2025 Vercel, Inc.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### Medusa Next.js starter

```
MIT License

Copyright (c) 2022 Medusa

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
