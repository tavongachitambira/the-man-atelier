# Media Storage and Delivery

> **Purpose:** How images are uploaded, stored, delivered, protected and deleted, for both public portfolio content and private customer photos.
> **Status:** Draft v0.1 · 2026-12-07 · Provider **Needs evaluation** ([ADR-0009](../05-architecture/adr/0009-media-storage-and-delivery.md)); limits below are proposals.
> **Related:** [Privacy](../08-security-and-compliance/privacy-and-data-protection.md) · [Data dictionary](../06-database/data-dictionary.md) · [Threat model](../08-security-and-compliance/threat-model.md)

## 1. Two kinds of media

| | Public (portfolio, products) | Private (customer reference photos) |
|---|---|---|
| Who uploads | Owner | Guest at request time |
| Delivery | CDN, responsive, modern formats | **Authenticated/expiring URLs only**, visible to the owner in the admin |
| Metadata | Keep what the owner wants | **Strip EXIF/GPS** |
| Retention | Until removed | Delete after the retention window ([proposed 30 days](../06-database/data-dictionary.md)) |
| Consent | Required if a client is identifiable | Collected implicitly by upload with a plain-language notice; never published |

## 2. Upload flow

1. Client asks the server for an **upload signature** (rate-limited; type/size/count constraints bound into the signature or preset).
2. Browser uploads **directly** to the provider; the server never proxies large files.
3. Server confirms the asset with the provider, **does not trust client-reported MIME or size**, stores `provider_ref`, kind, dimensions and `delete_after`.
4. If any step fails the request proceeds without photos; the user is told clearly.

## 3. Limits (proposed)

JPEG, PNG, WebP (and HEIC from iPhones, converted by the provider or rejected with a clear message) · ≤ 3 files and ≤ 10 MB each for customers · owner uploads up to a larger limit with automatic downscaling · SVG not accepted from users · filenames discarded and replaced by random ids.

## 4. Safety

- Customer images are untrusted content: shown only to the authenticated owner, in `<img>` elements (never rendered as documents), with a "report/delete" action.
- Provider-side transformation presets restrict formats, folders and sizes; unsigned uploads disabled.
- No public listing or guessable URLs for private assets; links expire.
- Deletion removes both the provider asset and the database row; failures are retried and alerted.
- Images of **minors** are never published without verifiable parental consent ([S21](../01-product/research/bibliography.md)).

## 5. Delivery and SEO

Responsive sizes with explicit dimensions to prevent layout shift; `alt` text mandatory before public use (admin enforces); descriptive file/slug names for public items; lazy loading below the fold; the LCP image is prioritised.

## 6. Cost and portability

Estimate storage and bandwidth at A-005 volume before choosing a plan; keep originals exportable; wrap the provider behind `MediaPort`; avoid provider-specific URL formats in content (store `provider_ref`, build URLs in one place).
