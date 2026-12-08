# Golden Hour — Premium Photography Studio

**Every Frame Tells a Story.**

A premium photography studio website and private client-gallery platform, built with Next.js, TypeScript, Tailwind CSS and Supabase.

## Current implementation
- Cinematic responsive public studio homepage with live portfolio/service CMS data
- Working public enquiry form with a private admin inbox
- Admin content manager for portfolio projects, services and testimonials
- Studio profile/contact settings editor
- Supabase email/password login foundation
- Protected admin area and sign-out
- Event creation/listing/deletion
- Album creation/listing/deletion
- Direct-to-private-Cloudflare-R2 upload flow for JPEG, PNG, WebP and AVIF (up to 100 MB per file)
- Server-side verification of uploaded object existence, size and MIME type before saving photo metadata
- Owner-authorized, short-lived signed URLs for downloading original photos
- Client gallery pages with password gate, signed access cookie and short-lived original image URLs (requires server-only service key and R2 credentials)
- Event-level publish and password settings
- Supabase SQL schema with row-level security
- Environment variable template

## Stack
- Next.js App Router + TypeScript
- Tailwind CSS v4
- Supabase Auth + PostgreSQL + RLS
- Framer Motion and Lucide icons

## Local setup
1. Install Node.js 20+.
2. Clone this repository.
3. Run `npm install`.
4. Copy `.env.example` to `.env.local`.
5. Use the Golden Hour Supabase project and set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and the server-only `SUPABASE_SERVICE_ROLE_KEY` in `.env.local`.
6. The schema is provisioned in the connected Supabase project; for a fresh project, run `supabase/schema.sql` in the SQL Editor.
7. Create the studio owner's user in Supabase Authentication before using the admin area.
8. Run `npm run dev` and open `http://localhost:3000`.

## Environment variables
See `.env.example`. Never commit real API keys, database passwords or storage secrets. R2 credentials power the private direct-upload endpoint. Configure the bucket CORS policy to allow PUT from your local and production site origins, with the Content-Type request header. Keep the bucket private; do not enable public object access.

## Connected infrastructure
- Supabase project `Golden Hour` is provisioned in the Mumbai region on the Free plan.
- The `events`, `albums` and `photos` tables are created with owner-scoped RLS policies.
- Supabase project URL and publishable key are configured in the Render service environment.
- A gallery password signing secret is configured in Render; the server-only Supabase service-role key and Cloudflare R2 credentials are still missing.
- Cloudflare R2 still needs a private bucket and credentials before photo uploads can work.

## Important production status
This repository is an active build, not yet a production-ready commercial deployment. Bulk ZIP downloads, image preview/thumbnail processing, contact email notifications, rate limiting/CAPTCHA, admin account provisioning, automated end-to-end tests and production security review still need implementation and verification. The guest-gallery route code is present but cannot serve galleries until the server-only Supabase service key and private R2 credentials are configured. Do not use it with real client photographs until those pieces are complete and tested.

## Deployment
The current demo service is hosted on Render Free at `https://golden-hour-photography.onrender.com`. Configure Supabase Auth redirect URLs for the production domain. Configure private R2 storage only through server-side credentials; never expose R2 secrets to browser code. Render Free may spin down while idle and is not a production SLA.
