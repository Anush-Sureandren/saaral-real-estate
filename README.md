# Saaral Real Estate

## Local preview

From the project directory, use Node.js and npm. This workspace was developed with Node 26.15.1. On Windows run `npm.cmd ci` on a fresh checkout, then `npm.cmd run dev`. Open http://localhost:3000. The current workspace already has dependencies installed.

Without Supabase variables the app shows six samples from src/data.ts using illustrative Stitch photographs. Forms validate but never save. Admin login is unavailable. Search engines are discouraged from indexing demo pages. No service key is needed.

## Connecting a staging project

1. Use a dedicated Supabase project you control. Apply supabase/migrations/202612250001_saaral.sql once through the project SQL editor or your migration pipeline. The script expects Supabase Auth and Storage schemas and an empty application schema. It creates the private estate bucket. Review any pre-existing storage policies first.
2. In Supabase Authentication, disable open registration for this admin-only application. Create and confirm a user. In the Table Editor add a profiles row with the matching Auth UUID as id and admin as role. Only a trusted project operator should grant roles. Staff have no administration rights.
3. Set the names in .env.example in an ignored .env.local file or the hosting environment. SUPABASE_URL is the project URL. SUPABASE_PUBLISHABLE_KEY is its publishable key. SITE_URL is the full website origin without a trailing slash. Never substitute a secret or service-role key. Set all values before building. Restart after changing local variables.
4. Visit /admin/login. Access uses an HTTP-only cookie and expires with the access token. Sign in again after expiry. Logout clears this browser cookie. Remove the profile to revoke admin rights. Add verified office details and international phone numbers under Settings to activate contact links.
5. Create a draft, enter areas in square feet and prices in rupees, and upload photographs and layouts. Save and edit positions to choose a cover. The lowest numbered photograph is first. Mark verified approvals only. Publish when ready. Archive hides a property while retaining leads. Removing an image detaches the record. Unreferenced files, including interrupted uploads, need periodic cleanup. Previously signed URLs can last one hour.

## Quality checks

Run `npm.cmd run lint`, `npx.cmd tsc --noEmit`, `node tests/database.mjs`, `npm.cmd run build`, then `npx.cmd playwright test` in demo mode. Playwright starts production on local port 3107 and uses installed Microsoft Edge. The database suite runs in memory with stand-ins for Auth and Storage tables. It has no production connection.

## Deployment checklist

- Choose a Node-compatible Next.js host with HTTPS, image processing support and request limits compatible with uploads. Use npm ci, npm run build and npm start. Configure the three variables separately for staging and production. Verify the generated sitemap, robots and social preview against the final domain.
- Replace draft policies, add approved business details, verify photo usage rights, and publish only verified listings and testimonials. The marketing and team photographs are illustrative.
- In staging test valid and rejected logins, expiry, logout, upload and reorder, archive, CSV, enquiries and visits end to end. Test RLS with anonymous and non-admin clients. Check Supabase advisors, backups, retention and rate limits. Add abuse controls for anonymous inserts before promotion. The public key permits direct inserts subject to database policies.
- Keep each batch below 20 MB and each file below 5 MB or a lower host limit. Catalogue and admin lists currently target small inventories and load within the configured Supabase row limit. Add server pagination before exceeding it.
- Run keyboard and screen reader checks and test on real phones. Confirm map consent and WhatsApp routing. Only deploy with owner approval.
