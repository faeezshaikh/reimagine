# Vercel Deployment Guide

This guide walks through deploying Reimagine to Vercel with all required services.

## Prerequisites Checklist

- [ ] GitHub account with repo pushed
- [ ] Vercel account (free tier works)
- [ ] OpenAI API key with credits
- [ ] Neon account (free tier)
- [ ] Upstash account (free tier)
- [ ] Cloudflare account (for R2, free tier) OR Vercel Blob
- [ ] Inngest account (free tier)

## Step-by-Step Deployment

### 1. Set Up Neon Postgres (2 minutes)

1. Go to [neon.tech](https://neon.tech) and sign up
2. Click "Create Project"
3. Choose region closest to your users
4. Copy the connection string from the dashboard
   - Format: `postgresql://user:pass@host/database?sslmode=require`
5. Save this for later as `DATABASE_URL`

### 2. Set Up Upstash Redis (2 minutes)

1. Go to [upstash.com](https://upstash.com) and sign up
2. Click "Create Database"
3. Choose "Global" type
4. Select region
5. Go to "REST API" tab
6. Copy both:
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`

### 3. Set Up Cloudflare R2 (5 minutes)

1. Go to [cloudflare.com](https://cloudflare.com) and sign up
2. Navigate to R2 Object Storage (left sidebar)
3. Click "Create bucket"
4. Name it `reimagine` (or your preferred name)
5. Create an R2 API Token:
   - Go to "Manage R2 API Tokens"
   - Click "Create API Token"
   - Permissions: "Object Read & Write"
   - Apply to specific bucket: `reimagine`
   - Copy the credentials:
     - `R2_ACCESS_KEY_ID`
     - `R2_SECRET_ACCESS_KEY`
6. Note your Account ID from the R2 overview page
7. For public access, set up a custom domain or use R2's public URL:
   - Go to bucket settings
   - Enable public access
   - Note the public URL

**Alternative: Use Vercel Blob**
If you prefer Vercel's storage:
- Set `STORAGE_TYPE=vercel-blob`
- Add `@vercel/blob` to dependencies
- Update `storage.ts` to use Vercel Blob
- No R2 setup needed

### 4. Set Up Inngest (3 minutes)

1. Go to [inngest.com](https://inngest.com) and sign up
2. Click "Create App"
3. Name it "reimagine"
4. Copy from the dashboard:
   - `INNGEST_EVENT_KEY`
   - `INNGEST_SIGNING_KEY` (starts with `signkey-prod-`)

### 5. Deploy to Vercel (5 minutes)

#### Option A: Via GitHub (Recommended)

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) and sign in
3. Click "New Project"
4. Import your GitHub repository
5. Configure project:
   - **Framework Preset**: Next.js
   - **Root Directory**: `./`
   - **Build Command**: `npm run build` (default)
   - **Output Directory**: `.next` (default)

#### Option B: Via Vercel CLI

```bash
npm i -g vercel
vercel
```

### 6. Configure Environment Variables in Vercel

Go to: Project Settings → Environment Variables

Add these variables (for Production, Preview, and Development):

```env
# Database
DATABASE_URL=postgresql://user:pass@neon-host/db?sslmode=require

# Redis
UPSTASH_REDIS_REST_URL=https://your-redis.upstash.io
UPSTASH_REDIS_REST_TOKEN=your-token-here

# OpenAI
OPENAI_API_KEY=sk-your-openai-key

# Budget
COST_PER_IMAGE_USD=0.04
MONTHLY_BUDGET_USD=200

# Storage (R2)
STORAGE_TYPE=r2
R2_ACCOUNT_ID=your-account-id
R2_ACCESS_KEY_ID=your-access-key
R2_SECRET_ACCESS_KEY=your-secret-key
R2_BUCKET_NAME=reimagine
R2_PUBLIC_URL=https://pub-xxxxx.r2.dev

# Inngest
INNGEST_EVENT_KEY=your-event-key
INNGEST_SIGNING_KEY=signkey-prod-xxxxx

# App URL (UPDATE after first deploy)
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
```

**Important**: After your first deployment, update `NEXT_PUBLIC_APP_URL` with your actual Vercel URL.

### 7. Initialize Production Database

After deployment completes:

```bash
# Set your Neon DATABASE_URL
export DATABASE_URL="postgresql://..."

# Push schema
npx prisma db push

# Seed presets
npm run db:seed
```

### 8. Connect Inngest to Vercel

1. Go to Inngest dashboard → Your app → Settings
2. Add Vercel app URL
3. Set Sync URL: `https://your-app.vercel.app/api/inngest`
4. Click "Sync App"
5. Verify connection is successful

### 9. Test Your Deployment

1. Visit your Vercel URL
2. Try uploading an image
3. Select a preset
4. Generate redesign
5. Monitor in Inngest dashboard (https://app.inngest.com)

### 10. Set Up Monitoring (Optional)

#### Vercel Analytics
1. Go to Project → Analytics
2. Enable Vercel Analytics
3. Monitor traffic and performance

#### Inngest Monitoring
1. Dashboard shows all function runs
2. Set up alerts for failures

#### Sentry (Optional)
```bash
npm install @sentry/nextjs
npx @sentry/wizard@latest -i nextjs
```

## Post-Deployment Checklist

- [ ] Homepage loads correctly
- [ ] Can upload and generate images
- [ ] Generated images are visible
- [ ] Share links work
- [ ] Rate limiting works (test 4 uploads in a row)
- [ ] Budget tracking updates (check database)
- [ ] Inngest functions execute
- [ ] Cleanup cron runs (check after 1 hour)

## Updating Environment Variables

1. Go to Vercel Project Settings → Environment Variables
2. Edit the variable
3. Redeploy: `vercel --prod` or push to main branch

## Troubleshooting

### Images not generating
- Check Inngest dashboard for errors
- Verify `OPENAI_API_KEY` is correct
- Check Vercel function logs

### "Failed to upload" errors
- Verify R2 credentials
- Check bucket permissions
- Test R2 connection manually

### Rate limit not working
- Check Upstash Redis connection
- Verify `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`
- Test Redis manually

### Database errors
- Verify Neon connection string
- Check if database schema is pushed
- Ensure `prisma generate` ran during build

### Budget not enforcing
- Check `MonthlySpend` table has data
- Verify `MONTHLY_BUDGET_USD` is set
- Test by lowering budget temporarily

## Costs Overview

### Free Tier Limits
- **Vercel**: 100 GB bandwidth, 100 GB-hrs compute
- **Neon**: 0.5 GB storage, 1 compute branch
- **Upstash**: 10K commands/day
- **Cloudflare R2**: 10 GB storage, 1M Class A operations
- **Inngest**: 10K function runs/month

### Expected Usage (per 1000 jobs)
- **OpenAI**: $80 (2 images × $0.04)
- **Bandwidth**: ~5 GB (uploads + downloads)
- **Database**: Minimal (metadata only)
- **Redis**: ~3K commands
- **R2**: ~2K Class A operations, ~2 GB storage
- **Inngest**: ~1K function runs

**Monthly cost for 2,500 jobs**: ~$200 (hits your cap)

## Scaling Considerations

### If you exceed free tiers:

**Vercel Pro** ($20/mo)
- 1 TB bandwidth
- 1000 GB-hrs compute
- Priority support

**Neon Scale** ($19/mo)
- Autoscaling compute
- More storage

**Upstash** (pay-as-you-go)
- $0.2 per 100K commands
- ~$0.60/mo for 300K commands

**R2** (pay-as-you-go)
- $0.015 per GB storage/mo
- $4.50 per 1M Class A operations
- ~$5-10/mo for typical usage

**Inngest Pro** ($20/mo)
- 500K function runs
- Advanced features

## Support

- **Vercel**: [vercel.com/support](https://vercel.com/support)
- **Neon**: [neon.tech/docs](https://neon.tech/docs)
- **Upstash**: [upstash.com/docs](https://upstash.com/docs)
- **Inngest**: [inngest.com/docs](https://inngest.com/docs)
- **OpenAI**: [platform.openai.com/docs](https://platform.openai.com/docs)
