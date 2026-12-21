# Assets

Everything the storefront renders lives in `public/`. This file lists what is
actually there, what uses it, and where it came from.

## Brand renders (used on the homepage)

| File | Size | Used by | What it is |
| --- | --- | --- | --- |
| `public/media/hero-pharmacy.webp` | 1400 × 1400 | `src/features/home/Hero.tsx` | Still life of a full pharmacy: pill bottles, a blister strip, an amber serum dropper, a cream jar and a folded mint towel on a light surface. |
| `public/media/campaign-delivery.webp` | 1600 × 1067 | `src/features/home/Campaign.tsx` | Mint delivery scooter with a plain white medical box on a dark navy/teal studio. Not currently referenced by the page. |
| `public/media/campaign-delivery-light.webp` | 1600 × 1067 | `src/features/home/Campaign.tsx` | The same scooter and box on a light mint studio, so the vehicle reads clearly inside the dark campaign panel. This is the file the page uses. |

Both were made for this project: no people, no lettering, no logos and no
third-party packaging. They are brand assets, not stock photography, and they can
be replaced by dropping a new file in `public/media` and pointing the component
at it.

## Category art

`public/media/3d/` holds the six dosage-form illustrations referenced by
`src/lib/dosage.ts`, one per category, drawn in the same style and palette:

| File | Category |
| --- | --- |
| `cat-medicines.webp` | أقراص (tablets) |
| `cat-vitamins.webp` | كبسولات / فيتامينات |
| `cat-baby.webp` | شراب and paediatric forms |
| `cat-beauty.webp` | كريمات |
| `cat-personal.webp` | قطرات and personal care |
| `cat-devices.webp` | بخاخات |

The first six tiles on the homepage load eagerly; the rest of the catalogue
loads them lazily.

## Product imagery

The API has no product images. Every product without `imageUrl` renders
`public/media/product-placeholder.webp` through `src/components/ProductMedia.tsx`.
Changing `PLACEHOLDER_IMAGE` in `src/lib/dosage.ts` changes every product at
once. No packaging is fabricated per product.

## Not referenced

These files are still in the repository but no component uses them:

- `public/media/hero.webp`, `public/media/campaign.webp`
- `public/media/cat-tablet.webp`, `cat-capsule.webp`, `cat-syrup.webp`,
  `cat-cream.webp`, `cat-drops.webp`, `cat-spray.webp`
- `public/media/3d/hero.webp`, `public/media/3d/rider.webp`

They are kept so an earlier direction can be restored without regenerating art.

## Type

Only Cairo is loaded: `public/fonts/Cairo-*-normal-{arabic,latin}.woff2`, declared
in `src/styles/fonts.css` and used through `--font-body` and `--font-display`.
`index.html` preloads the 600 and 400 Arabic subsets.

The Alexandria, IBM Plex Sans Arabic and Instrument Serif files in
`public/fonts` are left over from an earlier type direction and are not declared
in any `@font-face` rule, so the browser never downloads them.
