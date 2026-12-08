# Golden Hour — Premium Photography Studio

**Every Frame Tells a Story.**

A premium photography studio website and private client-gallery platform, built with Next.js, TypeScript, Tailwind CSS and Supabase.

## Current implementation
- Cinematic responsive public studio homepage with live portfolio/service CMS data
- Public enquiry form with a private admin inbox
- Admin content manager for portfolio projects, services and testimonials
- Studio profile/contact settings editor
- Supabase email/password login foundation
- Protected admin area and sign-out
- Event creation/listing/deletion
- Album creation/listing/deletion
- Direct-to-private-Supabase-Storage upload flow for JPEG, PNG, WebP and AVIF (up to 50 MB per file on the current Free bucket)
- Server-side verification of uploaded object existence, size and MIME type before saving photo metadata
- Owner-authorized, short-lived signed URLs for downloading original photos
- Client gallery pages with password gate, signed access cookie and short-lived original image URLs
- Event-level publish and password settings
- Supabase SQL schema with row-level security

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
5. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and the server-only `SUPABASE_SERVICE_ROLE_KEY` in `.env.local`.
6. For a fresh project, run `supabase/schema.sql` in the Supabase SQL Editor.
7. Create the studio owner's user in Supabase Authentication before using the admin area.
8. Run `npm run dev` and open `http://localhost:3000`.

## Environment variables
See `.env.example`. Never commit real API keys, database passwords or storage secrets. Supabase Storage bucket `golden-hour-media` is private. Authenticated owner-scoped RLS policies protect uploads, previews and deletion. The current Free plan has a 1 GB storage allowance and a 50 MB file limit; this is suitable for testing, not a full wedding-media business.

## Connected infrastructure
- Supabase project `Golden Hour` is provisioned in the Mumbai region on the Free plan.
- The `events`, `albums` and `photos` tables are created with owner-scoped RLS policies.
- Supabase URL, anon key, server-only service-role key, gallery password secret and site URL are configured in Render environment variables.
- Supabase Storage bucket `golden-hour-media` is private, with owner-scoped Storage RLS policies.

## Important production status
This repository is an active build, not yet a production-ready commercial deployment. Bulk ZIP downloads, video uploads/streaming, image preview/thumbnail processing, contact email notifications, rate limiting/CAPTCHA, admin account provisioning, automated end-to-end tests and production security review still need implementation and verification. Do not use it with real client photographs until those pieces are complete and tested.

## Deployment
The current demo service is hosted on Render Free at `https://golden-hour-photography.onrender.com`. Configure Supabase Auth redirect URLs for the production domain. Keep the Supabase service-role key server-only; never expose it to browser code. Render Free may spin down while idle and is not a production SLA.
