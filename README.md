# Reimagine - AI-Powered Room & Garden Design MVP

Transform your spaces with AI-generated design concepts. Upload a photo, choose a style, and see your room or garden reimagined in seconds.

## Features

- 🎨 **10+ Design Styles** - Modern Minimal, Scandinavian, Japandi, Mediterranean, Zen Garden, and more
- 🚀 **Fast Generation** - Powered by OpenAI DALL-E
- 📊 **Cost Control** - $200/month hard cap with per-IP rate limiting
- 🔒 **Privacy First** - Automatic 24-hour file deletion
- 🔗 **Shareable Results** - Unique shareable links for each generation
- ⚡ **Background Processing** - Using Inngest for job management

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Database**: Neon Postgres (prod) / Local Postgres (dev)
- **Cache/Rate Limiting**: Upstash Redis (prod) / Local Redis (dev)
- **Background Jobs**: Inngest
- **Storage**: Cloudflare R2 (prod) / Local filesystem (dev)
- **AI**: OpenAI DALL-E 2

## Local Development Setup

### Prerequisites

- Node.js 18+
- Docker & Docker Compose
- OpenAI API key

### Step 1: Clone and Install

```bash
git clone <repo-url>
cd reimagine
npm install
```

### Step 2: Start Local Services

```bash
# Start Postgres and Redis
docker-compose up -d

# Verify services are running
docker-compose ps
```

### Step 3: Configure Environment

```bash
cp .env.example .env
```

Edit `.env` and add your OpenAI API key:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/reimagine"
REDIS_URL="redis://localhost:6379"
OPENAI_API_KEY="sk-your-key-here"
COST_PER_IMAGE_USD="0.04"
MONTHLY_BUDGET_USD="200"
STORAGE_TYPE="local"
INNGEST_EVENT_KEY="local"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### Step 4: Initialize Database

```bash
# Push schema to database
npx prisma db push

# Seed presets
npm run db:seed

# (Optional) Open Prisma Studio to view data
npm run db:studio
```

### Step 5: Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

### Step 6: Set Up Inngest Dev Server

In a separate terminal:

```bash
npx inngest-cli@latest dev
```

This starts the Inngest Dev Server at [http://localhost:8288](http://localhost:8288) where you can monitor background jobs.

## Project Structure

```
reimagine/
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── seed.ts                # Preset seeding script
├── src/
│   ├── app/
│   │   ├── page.tsx           # Landing page with before/after sliders
│   │   ├── create/page.tsx    # Upload & preset selection
│   │   ├── job/[id]/page.tsx  # Job status & results
│   │   ├── r/[shareToken]/    # Public share page
│   │   └── api/
│   │       ├── jobs/          # Job creation & status endpoints
│   │       └── inngest/       # Inngest webhook endpoint
│   ├── components/
│   │   └── BeforeAfterSlider.tsx
│   ├── lib/
│   │   ├── db.ts              # Prisma client
│   │   ├── redis.ts           # Redis client
│   │   ├── storage.ts         # Storage abstraction (local/R2)
│   │   ├── openai.ts          # OpenAI client
│   │   ├── rate-limit.ts      # Rate limiting logic
│   │   └── budget.ts          # Budget tracking
│   └── inngest/
│       ├── client.ts
│       └── functions/
│           ├── generate-images.ts    # Image generation job
│           └── cleanup-old-files.ts  # Cleanup cron job
├── docker-compose.yml         # Local Postgres + Redis
└── package.json
```

## API Endpoints

### POST /api/jobs
Create a new generation job.

**Request:**
```json
{
  "presetId": "modern-minimal",
  "image": "base64-encoded-image",
  "filename": "room.jpg",
  "contentType": "image/jpeg"
}
```

**Response:**
```json
{
  "id": "clx...",
  "shareToken": "clx...",
  "status": "queued"
}
```

**Error Codes:**
- `429` - Rate limit exceeded
- `402` - Monthly budget exceeded
- `400` - Invalid request

### GET /api/jobs/:id
Get job status and results.

**Response:**
```json
{
  "id": "clx...",
  "shareToken": "clx...",
  "status": "completed",
  "preset": {
    "name": "Modern Minimal",
    "description": "...",
    "category": "room"
  },
  "originalUrl": "https://...",
  "generatedUrls": ["https://...", "https://..."],
  "createdAt": "2024-...",
  "completedAt": "2024-..."
}
```

## Rate Limits & Budget

### Free Tier Limits
- **Per job**: 2 image variations
- **Per IP**: 3 jobs per day
- **Burst limit**: 1 job per minute

### Budget Enforcement
- Hard cap: $200/month (configurable)
- Estimated cost per image: $0.04 (DALL-E 2, 1024x1024, low quality)
- Jobs blocked when estimated cost exceeds remaining budget
- Monthly spend resets automatically on the 1st of each month

### Privacy
- Uploaded and generated images stored for 24 hours
- Automatic cleanup via Inngest cron job (runs hourly)
- Share tokens remain valid (metadata only)

## Deployment to Vercel

### Step 1: Set Up External Services

#### Neon Postgres
1. Create account at [neon.tech](https://neon.tech)
2. Create new project
3. Copy connection string (starts with `postgresql://`)

#### Upstash Redis
1. Create account at [upstash.com](https://upstash.com)
2. Create new Redis database
3. Copy `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`

#### Cloudflare R2 (Optional - can use Vercel Blob instead)
1. Create Cloudflare account
2. Navigate to R2 Object Storage
3. Create bucket named "reimagine"
4. Create API token with R2 permissions
5. Note: Account ID, Access Key ID, Secret Access Key
6. Set up public access URL (if needed)

#### Inngest
1. Create account at [inngest.com](https://inngest.com)
2. Create new app
3. Copy Event Key and Signing Key

### Step 2: Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Step 3: Configure Environment Variables in Vercel

Go to your Vercel project settings → Environment Variables and add:

```env
# Database
DATABASE_URL=postgresql://...  # From Neon

# Redis
UPSTASH_REDIS_REST_URL=https://...
UPSTASH_REDIS_REST_TOKEN=...

# OpenAI
OPENAI_API_KEY=sk-...

# Budget
COST_PER_IMAGE_USD=0.04
MONTHLY_BUDGET_USD=200

# Storage (R2)
STORAGE_TYPE=r2
R2_ACCOUNT_ID=...
R2_ACCESS_KEY_ID=...
R2_SECRET_ACCESS_KEY=...
R2_BUCKET_NAME=reimagine
R2_PUBLIC_URL=https://...

# Inngest
INNGEST_EVENT_KEY=...
INNGEST_SIGNING_KEY=signkey-prod-...

# App URL
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
```

### Step 4: Initialize Production Database

```bash
# Set DATABASE_URL to your Neon connection string
npx prisma db push

# Seed presets
npm run db:seed
```

### Step 5: Connect Inngest

1. In Inngest dashboard, add your Vercel app URL
2. Set webhook URL: `https://your-app.vercel.app/api/inngest`
3. Inngest will verify the connection

### Step 6: Verify Deployment

- Visit your Vercel URL
- Test image generation
- Check Inngest dashboard for job execution
- Monitor logs in Vercel dashboard

## Cost Estimation

### OpenAI Costs (DALL-E 2)
- **1024x1024, low quality**: ~$0.04 per image
- **Free tier**: 2 images per job = $0.08 per job
- **Daily max per IP**: 3 jobs = $0.24 per IP
- **Monthly budget**: $200 = ~2,500 jobs or 5,000 images

### Infrastructure Costs
- **Vercel**: Free tier (Hobby)
- **Neon Postgres**: Free tier (0.5 GB storage, 1 branch)
- **Upstash Redis**: Free tier (10K commands/day)
- **Cloudflare R2**: Free tier (10 GB storage, 1M Class A operations)
- **Inngest**: Free tier (10K function runs/month)

**Total estimated monthly cost**: $0-10 in infrastructure + $0-200 in OpenAI costs

## Monitoring & Debugging

### View Database
```bash
npx prisma studio
```

### Check Redis
```bash
redis-cli
> KEYS *
```

### Monitor Inngest Jobs
- Local: http://localhost:8288
- Production: https://app.inngest.com

### View Logs
```bash
# Vercel
vercel logs

# Local
npm run dev
```

## Common Issues

### "Job stuck in queued status"
- Check Inngest Dev Server is running
- Verify Inngest webhook is configured correctly
- Check Vercel function logs

### "Rate limit errors in development"
- Redis might not be running: `docker-compose up -d`
- Check `REDIS_URL` in `.env`

### "Images not loading"
- **Local**: Check `uploads/` directory exists
- **Production**: Verify R2 credentials and bucket permissions

### "Budget exceeded"
- Check current spend: Query `MonthlySpend` table
- Reset manually if needed (new month starts automatically)

## License

MIT

## Support

For issues, please create a GitHub issue or contact support.
