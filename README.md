# BDACC Official Web Portal

Official web portal for the **Big Data Analytics and Consulting Cell (BDACC)** at **NIT Warangal**, showcasing club initiatives, team rosters, events, technical blogs, and student consultancy projects.

## Tech Stack

- **Frontend:** React 19, React Router, Vite, Tailwind CSS, Lucide Icons
- **3D Visualization:** Three.js, React Three Fiber, Drei, Postprocessing
- **Backend & Auth:** Supabase (PostgreSQL relational schemas, Row Level Security, Supabase Auth)
- **Messaging:** EmailJS (contact form delivery)

## Key Architecture Highlights

1. **Interactive 3D Neural Core (`src/components/HeroAI.jsx`)**
   - Mounted once at the application root so WebGL context and shaders persist smoothly across routes.
   - Pointer-driven parallax/orbital tilt and click-triggered energy pulses.
   - Adaptive mesh complexity (reduced particle/star counts, clamped DPR, and `prefers-reduced-motion` support) plus `InstancedMesh` node rendering and explicit GPU `BufferGeometry` disposal on unmount.

2. **Supabase Relational Data & Auth (`supabase/schema.sql`, `src/context/AuthContext.jsx`, `src/services/bdaccData.js`)**
   - Normalized PostgreSQL schema covering `profiles`, `members`, `events`, `event_registrations`, `projects`, and `blog_posts` with foreign keys and Row Level Security (RLS) policies.
   - Direct client-side queries and authenticated staff management (`/auth` and `/portal`) via Supabase PostgREST + RLS without boilerplate CRUD backend logic.
   - Graceful fallback to Google Sheets (members) and curated local data when Supabase tables have not yet been seeded.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure `.env`:
   ```env
   VITE_SUPABASE_URL=...
   VITE_SUPABASE_ANON_KEY=...
   VITE_EMAILJS_SERVICE_ID=...
   VITE_EMAILJS_TEMPLATE_ID=...
   VITE_EMAILJS_PUBLIC_KEY=...
   ```
3. Provision the database in your Supabase SQL Editor by running `supabase/schema.sql` followed by `supabase/seed.sql`.
4. Start the dev server:
   ```bash
   npm run dev
   ```
