# Assets

## Photography

Photographs are used under the Pexels license (free to use, no attribution
required). They are placeholders for the pharmacy's own photography and should
be replaced with the brand's images before launch.

| File | Source |
| --- | --- |
| `public/media/hero.webp` | https://www.pexels.com/photo/7815016/ |
| `public/media/product-placeholder.webp` | https://www.pexels.com/photo/13779109/ |
| `public/media/cat-tablet.webp` | https://www.pexels.com/photo/13779102/ |
| `public/media/cat-capsule.webp` | https://www.pexels.com/photo/13779110/ |
| `public/media/cat-syrup.webp` | https://www.pexels.com/photo/13779106/ |
| `public/media/cat-cream.webp` | https://www.pexels.com/photo/4938451/ |
| `public/media/cat-drops.webp` | https://www.pexels.com/photo/7795756/ |
| `public/media/cat-spray.webp` | https://www.pexels.com/photo/19147425/ |
| `public/media/campaign.webp` | https://www.pexels.com/photo/4210657/ |

## Type

- Alexandria (Arabic display) — Google Fonts, SIL Open Font License.
- IBM Plex Sans Arabic (body) — Google Fonts, SIL Open Font License.
- Instrument Serif (Latin labels and numerals) — Google Fonts, SIL Open Font License.

Font files are self-hosted in `public/fonts` as WOFF2.

## Product imagery

Products have no images in the API yet. Every product without `imageUrl` renders
`public/media/product-placeholder.webp` through `ProductMedia`. Replacing the
file, or pointing `PLACEHOLDER_IMAGE` in `src/lib/dosage.ts` elsewhere, changes
every product at once.
