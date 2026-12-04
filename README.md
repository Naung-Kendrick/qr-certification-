# VeriCert — QR Certificate & Credential Verification Web App

A Next.js web application for issuing, managing, and verifying student certificates via QR codes.

- **Public QR Verification (`/verify/[code]`)**: Scanning a certificate's QR code displays the student's verified portrait photo, full name, student ID, program, issue date, approval status, and official approval evidence.
- **Admin Portal (`/admin`)**: Password-protected dashboard to issue new certificates, **upload or replace student photos**, **edit student details & approval evidence**, and download printable QR codes.

## Free Hosting Recommendation: Vercel + Supabase

For a **100% free, always-on** deployment (without Render's 15-minute sleep delay or 30-day free PostgreSQL expiration):

1. **Vercel (Hobby Free Tier)** hosts the Next.js app and API routes with instant global response times when a QR code is scanned.
2. **Supabase (Free Tier)** provides persistent PostgreSQL database storage + 1 GB of image storage for student photos and approval evidence.

*(Why not local files on Vercel or Render? Both Vercel and Render's free tier have ephemeral filesystems, meaning uploaded photos and JSON files reset on redeploy or restart. Connecting Supabase solves that for free.)*

---

## Local Development (Zero Setup)

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000):
- Sample verification pages: `/verify/CERT-2026-001` and `/verify/CERT-2026-002`
- Admin portal: `/admin` (default local password: `admin123`)

In local mode (when `SUPABASE_URL` is not set), certificates are stored in `data/certificates.json` and uploaded images are saved in `public/uploads/`.

---

## Deploying Free to Vercel + Supabase

1. **Create a free Supabase project** at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in Supabase and run [`supabase/schema.sql`](./supabase/schema.sql) to create the `certificates` table and the `certificate-assets` public storage bucket.
3. Push this project to GitHub and import it into **Vercel** ([vercel.com](https://vercel.com)).
4. Add these **Environment Variables** in Vercel Project Settings:
   - `ADMIN_PASSWORD` — strong password for `/admin`
   - `ADMIN_SESSION_SECRET` — random 32+ character string
   - `SUPABASE_URL` — your Supabase Project URL
   - `SUPABASE_SERVICE_ROLE_KEY` — your Supabase `service_role` key (kept server-side only)
5. Deploy! Your QR codes will automatically encode your live `https://your-app.vercel.app/verify/<code>` URL.
