# Saaral agency redesign · 29 December 2026

The homepage now covers services, agency background, service principles and contact. Removed public catalogue queries, search, listing components, property pages and sample records from the frontend. Legacy URLs redirect to sections. Admin, authentication, storage and database schema remain intact.

Local checks cover six viewport widths from 360 to 1920 pixels, desktop and mobile section navigation, form validation, demo behaviour, legacy routes and protected admin routes. A local mock verified phone, WhatsApp and email destinations and accepted and rejected enquiry responses. No external messages or database writes were made.

Before launch, configure Supabase, SITE_URL and verified contacts, approve legal text and photography, and test live delivery in staging. See README.md for setup. Earlier entries below describe the previous site.

# Saaral development · 25 December 2026

## Local implementation

1. Inspected the existing App Router project, local Next guides, Stitch HTML and design system, plus 14 scaled reference screens. Original ZIP unchanged.
2. Converted 19 individual photographs to WebP. Kept brand tokens and existing Navbar. Self-hosted the two variable fonts. Compared 390 and 1440 homepage captures with Stitch. The layout adapts the reference, including a stacked mobile search and retained navigation. No pixel-perfect comparison of internal pages.
3–4. Added public routes, sample catalogue, filters, galleries, maps, forms, policy drafts and 404. Missing business data stays labelled. Sample listings are illustrative.
5–7. Added SQL migration, private storage, RLS, server-side admin session checks, property editing and archive, lead workflows, CSV, reviews and contact settings. Server rendering uses fresh data per request. No paid resources created.
8–9. Added responsive, browser and database tests, sitemap, metadata and robots. Fixed font import failure, lint findings and early search input issue.
10. Setup and deployment checklist in README.md. No deployment.

## Local checks

- Production build, lint and TypeScript passed.
- Playwright in Edge passed 3 tests. Verified no horizontal overflow on home, listings, two details, contact and about at 360, 390, 768, 1024, 1440 and 1920 pixels. Tested mobile menu, home links, villa query, empty state, price sorting, bedroom filter, gallery, invalid and demo enquiry, protected routes and 404. Map requests intercepted. No unexpected page errors in responsive check.
- In-memory PostgreSQL test passed using simulated Auth and Storage schemas. Verified draft isolation, listing writes and publication, media visibility, anonymous enquiry and visit inserts, invalid lead rejection, private lead reads, visit update and non-admin restrictions.

## Historical launch notes for the former catalogue

Connect a dedicated staging Supabase project, run the migration and advisors, provision an administrator, then verify real password login, session expiry, image uploads, signed URLs, publication, CSV, settings, testimonials and successful and failed customer submissions over the network. No live service was tested. Verify external map and WhatsApp destinations. Complete accessibility, performance and real-device reviews. Confirm business details, inventory, documentation, team and testimonial permissions, legal policies and domain. Review storage cleanup, catalogue row limits and abuse controls in README.
