# Manual Testing Guide

This guide helps you test all features of Reimagine before deploying to production.

## Prerequisites

- Local development environment running
- Docker services (Postgres + Redis) running
- Inngest Dev Server running
- OpenAI API key configured

## Test Scenarios

### 1. Landing Page (2 minutes)

**Test**: Basic functionality
- [ ] Visit http://localhost:3000
- [ ] Page loads without errors
- [ ] Both CTAs ("Redesign a Room" and "Design a Garden") are clickable
- [ ] Before/after sliders work (drag to compare)
- [ ] Images load correctly
- [ ] Mobile view works (resize browser)

**Expected**: Clean, professional landing page with working sliders

---

### 2. Upload Flow - Happy Path (3 minutes)

**Test**: Room redesign
1. [ ] Click "Redesign a Room"
2. [ ] Upload a room image (use test image or find one online)
3. [ ] Select a preset (e.g., "Modern Minimal")
4. [ ] Click "Generate Redesign"
5. [ ] Wait for redirect to job page
6. [ ] Observe status: queued → processing → completed
7. [ ] View original and generated images
8. [ ] Download one of the generated images
9. [ ] Copy share link
10. [ ] Open share link in incognito window

**Expected**: 
- Smooth flow with no errors
- 2 generated variations appear
- Share link works publicly
- Downloads work

**Timing**: Should complete in 30-60 seconds

---

### 3. Upload Flow - Garden (2 minutes)

**Test**: Garden redesign
1. [ ] Go back to home page
2. [ ] Click "Design a Garden"
3. [ ] Upload a garden/yard image
4. [ ] Select "Zen Garden" preset
5. [ ] Generate and verify results

**Expected**: Same smooth experience as room redesign

---

### 4. File Validation (5 minutes)

**Test**: Invalid uploads

Try uploading:
- [ ] File too large (>10MB)
- [ ] Wrong file type (.pdf, .txt)
- [ ] No file selected, just click generate

**Expected**: Clear error messages for each case

---

### 5. Rate Limiting (5 minutes)

**Test**: Daily limit
1. [ ] Complete 3 successful generations
2. [ ] Attempt a 4th generation
3. [ ] Check error message

**Expected**: 
- First 3 succeed
- 4th shows "Rate limit exceeded" error
- Error message shows remaining quota

**Test**: Burst limit
1. [ ] Wait 1 day OR clear Redis: `docker exec -it reimagine-redis redis-cli FLUSHALL`
2. [ ] Start 2 generations within 1 minute
3. [ ] Observe error on 2nd

**Expected**: Second request within 1 minute is blocked

---

### 6. Budget Enforcement (5 minutes)

**Test**: Monthly cap

**Option A**: Lower budget temporarily
1. [ ] Stop dev server
2. [ ] Edit `.env`: Set `MONTHLY_BUDGET_USD="0.10"`
3. [ ] Restart dev server
4. [ ] Attempt to generate (should fail)
5. [ ] Check error message

**Option B**: Test via database
1. [ ] Open Prisma Studio: `npm run db:studio`
2. [ ] Find or create MonthlySpend record for current month
3. [ ] Set totalCost to 199.95
4. [ ] Attempt generation
5. [ ] Should succeed (barely under budget)
6. [ ] Attempt another generation
7. [ ] Should fail (exceeds budget)

**Expected**: Budget cap is enforced, clear error message

**Reset**: Change budget back to 200 or delete MonthlySpend record

---

### 7. Job Status & Errors (3 minutes)

**Test**: Status polling
1. [ ] Start a generation
2. [ ] Observe job page polling behavior
3. [ ] Check that status updates automatically
4. [ ] Verify no excessive API calls (check Network tab)

**Test**: Failed job
1. [ ] Stop Inngest Dev Server
2. [ ] Start a generation
3. [ ] Observe job gets stuck in "queued"
4. [ ] Restart Inngest Dev Server
5. [ ] Wait for job to process

**Expected**: Graceful handling, status updates

---

### 8. Privacy & Cleanup (requires waiting)

**Test**: 24-hour deletion
1. [ ] Create a job with uploads/uploads directory
2. [ ] Note the filenames
3. [ ] Wait 24+ hours OR manually trigger cleanup:
   ```bash
   # Manually trigger cleanup via Inngest
   # Go to http://localhost:8288
   # Find "cleanup-old-files" function
   # Click "Test" or "Invoke"
   ```
4. [ ] Check that files are deleted from uploads/
5. [ ] Verify job record still exists but URLs are null

**Expected**: Files deleted, metadata preserved

---

### 9. Share Links (2 minutes)

**Test**: Public sharing
1. [ ] Complete a generation
2. [ ] Copy share link
3. [ ] Open in incognito/private window
4. [ ] Verify images load
5. [ ] Try the "Try Reimagine Free" CTA

**Test**: Invalid token
- [ ] Visit `/r/invalid-token-12345`
- [ ] Expect 404 page

**Expected**: Public share works, invalid tokens show 404

---

### 10. Mobile Responsiveness (3 minutes)

**Test**: Mobile devices
1. [ ] Resize browser to mobile size (375px width)
2. [ ] Navigate through full flow
3. [ ] Check before/after sliders on mobile
4. [ ] Test upload on mobile
5. [ ] Verify buttons are tappable

**Expected**: Fully functional on mobile

---

### 11. Database Integrity (5 minutes)

**Test**: Database state
1. [ ] Open Prisma Studio: `npm run db:studio`
2. [ ] Check tables:
   - [ ] Preset: Should have 10 presets
   - [ ] Job: Should have your test jobs
   - [ ] MonthlySpend: Should have current month record
3. [ ] Verify data integrity:
   - [ ] Jobs link to valid presets
   - [ ] Share tokens are unique
   - [ ] Costs are calculated

**Expected**: Clean, consistent data

---

### 12. Inngest Monitoring (2 minutes)

**Test**: Function execution
1. [ ] Open Inngest Dev Server: http://localhost:8288
2. [ ] Check functions list:
   - [ ] generate-images
   - [ ] cleanup-old-files
3. [ ] View function runs
4. [ ] Check execution logs
5. [ ] Verify no errors

**Expected**: All runs show success

---

### 13. Error Scenarios (5 minutes)

**Test**: Various error conditions

Simulate:
- [ ] Invalid OpenAI API key (temporarily)
- [ ] Database connection failure
- [ ] Redis connection failure
- [ ] Invalid preset ID in API call

**Expected**: Graceful error handling, no crashes

---

### 14. Performance (3 minutes)

**Test**: Load times
- [ ] Clear browser cache
- [ ] Load homepage - should be < 2 seconds
- [ ] Upload image - immediate preview
- [ ] Generate job - redirect < 1 second
- [ ] Poll job status - updates every 3 seconds

**Test**: Concurrent jobs
- [ ] Start 2 jobs from different browsers/IPs
- [ ] Both should process successfully

**Expected**: Fast, responsive experience

---

## Automated Checks

Run these commands to verify setup:

```bash
# Check Docker services
docker-compose ps

# Check database connection
npx prisma studio

# Check Redis
docker exec -it reimagine-redis redis-cli PING
# Should return: PONG

# Verify environment variables
cat .env | grep -v "^#" | grep "="

# Check for TypeScript errors
npm run build
```

## Pre-Deployment Checklist

Before deploying to Vercel:

- [ ] All tests above pass
- [ ] No TypeScript errors
- [ ] No console errors in browser
- [ ] Environment variables ready
- [ ] External services configured (Neon, Upstash, R2, Inngest)
- [ ] Budget and rate limits configured correctly
- [ ] Sample images tested on both room and garden

## Common Issues

**Job stuck in "queued"**
- Check Inngest Dev Server is running
- Check OpenAI API key is valid

**"Failed to upload"**
- Check uploads/ directory exists and is writable
- Verify storage configuration

**Rate limit not working**
- Check Redis is running: `docker-compose ps`
- Verify REDIS_URL in .env

**Images not loading**
- Check NEXT_PUBLIC_APP_URL matches your dev server
- Verify uploads/ directory

**Budget not enforcing**
- Check MonthlySpend table in database
- Verify MONTHLY_BUDGET_USD in .env

## Test Cleanup

After testing:

```bash
# Clear Redis
docker exec -it reimagine-redis redis-cli FLUSHALL

# Reset database (WARNING: deletes all data)
npx prisma db push --force-reset
npm run db:seed

# Clear uploads
rm -rf uploads/*

# Stop services
docker-compose down
```

## Production Testing

After deploying to Vercel:

1. [ ] Repeat core tests on production URL
2. [ ] Test from different locations/IPs
3. [ ] Monitor Inngest dashboard for function executions
4. [ ] Check Vercel logs for errors
5. [ ] Verify budget tracking in production database
6. [ ] Test rate limiting with actual IPs

## Support

If you encounter issues during testing:
1. Check Inngest Dev Server logs
2. Check Next.js dev server terminal
3. Check browser console
4. Review Prisma Studio for data issues
5. Check Docker logs: `docker-compose logs -f`
