# ADR-0009: Media storage and delivery

- **Status:** **Needs evaluation** · **Date:** 2026-12-07 · **Deciders:** developer (spike), owner (budget)
- **Related:** [Media storage](../../07-api-and-integrations/media-storage.md) · [Privacy](../../08-security-and-compliance/privacy-and-data-protection.md)

## Context
Two kinds of media: **public portfolio/product images** (performance and SEO matter) and **private customer reference images** (privacy matters; may include faces, minors, location metadata). Pricing, free-tier limits and India delivery performance for the candidates were **not verified**.

## Requirements
Signed direct uploads with type/size limits · responsive, modern-format delivery · **private/authenticated delivery with expiring URLs** · metadata (EXIF/GPS) stripping for customer uploads · deletion on schedule · export of originals · predictable cost at small volume · acceptable data location.

## Options
| Option | Notes |
|---|---|
| **Cloudinary** *(starting candidate)* | Transformations, signed uploads, authenticated delivery types (verify); vendor lock-in on URLs |
| ImageKit | Alternative image CDN (check India presence and pricing) |
| Cloudflare R2 + Images | Cheap storage; more assembly |
| Vercel Blob + framework image optimisation | Simple if hosted there; private-delivery story to check |
| S3-compatible + CDN | Maximum control; most work |

## Decision (provisional)
Define a `MediaPort` (`createUploadSignature`, `getPublicUrl(size)`, `getPrivateUrl(expiry)`, `delete`) and **spike two providers** against the requirements above. Public and private assets use **separate folders/types and separate retention rules**. Keep original files exportable.

## Consequences
The port keeps the provider swappable. Customer images are never served from public URLs.

## What could change this
Owner budget (Q-041); whether customer photo upload is kept in R1 (it is a *Should*, F-BKG-04).
