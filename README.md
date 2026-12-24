# حیات‌نگار · Personal Life OS

A multi-user, bilingual **Persian (RTL) / English (LTR)** Personal Life OS built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Supabase** (PostgreSQL + RLS + Auth + Realtime + Edge Functions), and **PWA / Web Push**.

## Multi-User Architecture & Sharing
Every account gets an isolated workspace enforced by PostgreSQL **Row Level Security (`(select auth.uid()) = user_id`)** and automatic onboarding via `handle_new_life_os_user()`.

### Option A: Share your deployed app with others
1. Deploy this Next.js app to a hosting provider (Vercel, Cloudflare Workers/Pages, Render, Railway, or a VPS with HTTPS).
2. In your **Supabase Dashboard**:
   - **Authentication -> URL Configuration**: set `Site URL` to your live HTTPS domain and add `https://your-domain.com/**` (and `http://localhost:3000/**` for local testing) to **Redirect URLs**.
   - **Authentication -> Providers -> Email**: either configure a **Custom SMTP** provider (e.g., Resend / Postmark / Gmail SMTP) so confirmation emails arrive reliably for all users, or turn off **Confirm email** for instant sign-up.
3. Share the live URL — anyone can create an account at `/login`, switch between Persian and English, and export JSON backups anytime.

### Option B: Self-host / Clone to a new Supabase project
1. Clone this repository and copy `.env.example` to `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` (generate with `npx web-push generate-vapid-keys`)
2. Run `supabase/migrations/202612210001_initial_schema.sql` in your Supabase SQL Editor or via `supabase db push`.
3. Optionally deploy `supabase/functions/reminder-dispatcher/index.ts` and schedule it with Supabase Cron.
4. Run `npm install && npm run build && npm run start`.
