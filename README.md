# Saaral Real Estate

## Single-page agency website

Run `npm ci` and `npm run dev` with Node.js 22 and open http://localhost:3000. The landing page in `src/site.tsx` uses local Stitch images and self-hosted fonts. Section links are defined in `src/links.ts`. Old villas and lands links including detail URLs redirect to offerings. About and contact redirect to their sections. Privacy and terms remain separate, unindexed drafts. The configured sitemap includes only the homepage.

## Enquiries and configuration

Without both Supabase variables, preview mode disables delivery and admin login. Copy the names from .env.example into ignored .env.local and restart after changes. Use SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY for a staging project and SITE_URL for the canonical origin. Never use a service key.

For a **new empty staging project only**, review and apply supabase/migrations/202612250001_saaral.sql. Keep existing projects and data intact. Disable public registration, provision a confirmed Auth user and assign their UUID the admin role in profiles. Sign in at /admin/login. Configure international phone and WhatsApp numbers, business email and office address under Settings. No social profiles are configured.

The server validates the interest and prefixes it to the message in enquiries. No new column is required. Confirm receipt in /admin/enquiries before launch. Review the draft legal copy, image permissions, database policies and abuse controls. The admin inventory, private media, testimonials and visits remain available. Publishing an inventory record no longer adds a page. Existing public database read policies remain in effect and need separate review if inventory should become private.

## Checks

Run `npm run lint`, `npx tsc --noEmit`, `node tests/database.mjs`, `npm run build` and `npx playwright test`. The database suite runs in memory. Playwright uses installed Chrome and starts a production preview on port 3107. Run browser tests without Supabase credentials. Verify real enquiries, authentication, storage, CSV and contact destinations separately on staging.

## Customer preview on GitHub Pages

Select GitHub Actions in repository Settings → Pages. The Customer preview workflow publishes on pushes to main or manual runs. Share the deployment URL shown in Actions after a successful run. Treat this preview as public. It requests no indexing but has no access control. The preview excludes admin routes and uses a disabled enquiry form. Never put secrets or customer information in public content.

Run `bash scripts/pages.sh` after installing dependencies to generate the static site in build/preview/out, mounted at /saaral-real-estate/. Keep the selected public files and image list in the script up to date as the design changes. The regular Next.js application still requires a server for admin and real submissions.
