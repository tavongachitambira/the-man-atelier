# Information Architecture

> **Purpose:** Define the site structure, URLs and content model so navigation, SEO and data design agree.
> **Status:** Draft v0.1 · 2026-12-07 · Proposed
> **Related:** [Navigation](navigation-structure.md) · [Page specifications](../04-design/page-specifications.md) · [Data model](../06-database/data-model.md)

## 1. Sitemap

```mermaid
flowchart TD
  H[Home /] --> S[Services /services]
  S --> SD[Service /services/slug]
  H --> P[Portfolio /work]
  P --> PI[Work item /work/slug]
  H --> A[About /about]
  H --> R[Request /book]
  R --> RC[Confirmation /book/received]
  H --> M[Manage /manage/token]
  H --> SH[Shop /shop - R1 showcase, R2 store]
  SH --> SC[Category /shop/category]
  SH --> SP[Product /shop/category/slug]
  SH --> CT[Cart /cart - R2]
  CT --> CO[Checkout /checkout - R2]
  H --> C[Contact /contact]
  H --> F[FAQ /faq]
  H --> L[Policies /policies/slug]
  H --> ACC[Account /account - R2]
  ADM[Admin /admin - noindex]
```

## 2. URL rules

| Rule | Detail |
|---|---|
| Human slugs | `/services/<slug>`; slugs are stable; renames create redirects |
| One canonical URL | Trailing-slash policy chosen once; canonical tags on all pages |
| Private routes | `/manage/*`, `/admin/*`, `/account/*`, `/checkout` are `noindex` and excluded from the sitemap; manage URLs use `Referrer-Policy: strict-origin` (no path, so no token, is ever sent) |
| Query parameters | Filters use query strings (`?style=…`) and are canonicalised to the unfiltered page unless worth indexing |
| Language | English at launch; structure allows `/hi/…` later without moving existing URLs |

## 3. Content model (public)

| Entity | Fields (summary) | Source of truth |
|---|---|---|
| Service | name, slug, category, summary, body, price type + amount/range, factors, duration, buffer, preparation, FAQs, visibility, order | Admin |
| Portfolio item | title, slug, images (alt text), style tags, hair-type tags, service link, consent reference | Admin |
| Product (R1 showcase/R2) | name, slug, category, variants, price, images, ingredients, usage, hair-type tags, declarations, batch/expiry | Admin |
| Policy | slug, title, body, version, effective date | Admin (versioned) |
| Business profile | name, contact, address, hours, reply window, grievance contact | Admin settings |
| FAQ | question, answer, group | Admin |

## 4. Search-engine considerations

- `LocalBusiness`-family structured data from the business profile; `Service`, `Product`/`Offer` (R2) where accurate. Do **not** rely on FAQ rich results (not assumed available).
- Per-page title/description/social image (the 20 checks: [quality gates](../09-testing-and-quality/quality-gates.md)).
- Google Business Profile is managed by the owner and kept consistent with site data (NAP: name, address, phone) — F-SEO-02.
- Images carry alt text; decorative images have empty alt.

## 5. Priorities

Home → Services → Request is the money path; Portfolio supports trust. Shop is secondary in navigation until R2.
