# حیات‌نگار · Personal Life OS

A bilingual **Persian (RTL) / English (LTR)** Personal Life OS built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Supabase** (PostgreSQL + RLS + Auth + Realtime + Edge Functions), and **PWA / Web Push**.

## Features
- **Bilingual & Bidirectional (`fa` / `en`)**: Instant switching between Persian (`dir="rtl"`, `Vazirmatn`) and English (`dir="ltr"`, `IBM Plex Sans`), with Jalali (Saturday–Friday) and Gregorian calendars.
- **Themes**: `Dark Cinematic` (default) and `Light Modern`, plus System preference.
- **Dashboard & Telemetry**: Today's Plan buckets, Today Progress Ring, Brain Dump auto-sorter, Water/Sleep/Move trackers, Mood & Energy check-in, Habits, Upcoming Events with conflict detection, and customizable dashboard widgets.
- **Weekly Planner**: Saturday–Friday hourly grid with drag-and-drop rescheduling and mobile Agenda view.
- **Goals & Year**: Mind-map goals tree, 365/366-day Year-in-Dots matrix, and Weekly Completion Trend chart.
- **Personal Modules**: Dedicated workspaces for Fitness, Law Study, Content Studio, and Finance.
- **Realtime Sync & Notifications**: Supabase Realtime across all tables, In-App Notification Center, Web Push (`/sw.js` + VAPID), and `reminder-dispatcher` Edge Function.

## Local Setup
1. Copy `.env.example` to `.env.local` and fill in your Supabase URL, publishable key, and VAPID keys.
2. Install dependencies: `npm install`
3. Start development server: `npm run dev`
