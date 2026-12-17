# Deployment Checklist

## 1. Neon DB Setup

1. Create free account at [neon.tech](https://neon.tech)
2. Create project — region: `ap-south-1` (Mumbai) or closest to India
3. Copy **pooled** connection string → `DATABASE_URL`
   ```
   postgresql://user:pass@ep-xxx.ap-south-1.aws.neon.tech/dbname?pgbouncer=true&sslmode=require
   ```
4. Copy **direct** connection string → `DIRECT_URL`
   ```
   postgresql://user:pass@ep-xxx.ap-south-1.aws.neon.tech/dbname?sslmode=require
   ```

## 2. GitHub Repository

1. Push code to GitHub under `RamKrishnakumar` account
2. Verify `.env` is listed in `.gitignore`

## 3. Render Deployment

1. Create account at [render.com](https://render.com)
2. New Web Service → Connect GitHub repo
3. Render auto-detects `render.yaml`, or configure manually:
   - **Build:** `npm install && npx prisma generate && npx prisma db push && npm run build`
   - **Start:** `npm start`
4. Set environment variables:

   | Variable | Value |
   |---|---|
   | `DATABASE_URL` | Neon pooled connection string |
   | `DIRECT_URL` | Neon direct connection string |
   | `SESSION_SECRET` | Random 32+ character string |
   | `CRON_SECRET` | Random string |
   | `NTFY_TOPIC` | Your unique ntfy topic name |
   | `NTFY_SERVER` | `https://ntfy.sh` |
   | `WHATSAPP_API_KEY` | CallMeBot API key (optional) |
   | `WHATSAPP_PHONE` | Your phone with country code (optional) |
   | `NODE_ENV` | `production` |

5. Deploy

## 4. Database Seeding

After first deploy, seed the schedule templates. Either:

**Option A — Render Shell:**
```bash
npx prisma db seed
```

**Option B — Local with Neon URL:**
```bash
DATABASE_URL="your-neon-pooled-url" npx prisma db seed
```

## 5. cron-job.org Setup (Anti-Sleep)

Render free tier spins down after 15 min inactivity. External cron keeps it alive.

1. Create free account at [cron-job.org](https://cron-job.org)
2. New cron job:
   - **URL:** `https://your-app.onrender.com/api/cron/tick?secret=YOUR_CRON_SECRET`
   - **Method:** GET
   - **Schedule:** Every 5 minutes
   - **Time restriction:** 01:30–18:00 UTC (07:00–23:30 IST)
3. Test: visit the URL in browser — should return JSON with `date`, `time`, `transitions`, `alerts`

## 6. ntfy.sh Setup

1. Install **ntfy** app on iPhone (App Store)
2. Subscribe to your topic name (same as `NTFY_TOPIC`)
3. Set `NTFY_TOPIC` in Render env vars
4. Test: `curl -d "test" ntfy.sh/YOUR_TOPIC` — notification should appear

## 7. Apple Calendar .ics Feed

1. On iPhone: Settings → Calendar → Accounts → Add Account → Other → Add Subscribed Calendar
2. URL: `https://your-app.onrender.com/api/calendar.ics`
3. Set refresh to **Every Hour**
4. On Mac: Calendar app → File → New Calendar Subscription → same URL

## 8. CallMeBot WhatsApp (Optional)

1. Send activation message per CallMeBot instructions
2. Set `WHATSAPP_API_KEY` and `WHATSAPP_PHONE` in Render env vars

## 9. First Login

1. Visit your Render URL
2. Default PIN: **1234**
3. Change PIN after first login
