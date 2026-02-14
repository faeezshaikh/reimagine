import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { hashIP, checkRateLimit, incrementRateLimit } from '@/lib/rate-limit';
import { checkBudget, estimateJobCost } from '@/lib/budget';
import { uploadFile } from '@/lib/storage';
import { inngest } from '@/inngest/client';
import { z } from 'zod';

const createJobSchema = z.object({
  presetId: z.string(),
  image: z.string(), // base64 encoded
  filename: z.string(),
  contentType: z.string(),
});

export async function POST(request: NextRequest) {
  try {
    // Get IP address
    const forwarded = request.headers.get('x-forwarded-for');
    const ip = forwarded ? forwarded.split(',')[0] : request.headers.get('x-real-ip') || 'unknown';
    const ipHash = hashIP(ip);
    
    // Check rate limit
    const rateLimit = await checkRateLimit(ipHash);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { 
          error: 'Rate limit exceeded',
          dailyRemaining: rateLimit.dailyRemaining,
          minuteRemaining: rateLimit.minuteRemaining,
        },
        { status: 429 }
      );
    }
    
    // Parse request body
    const body = await request.json();
    const validated = createJobSchema.parse(body);
    
    // Check if preset exists
    const preset = await prisma.preset.findUnique({
      where: { id: validated.presetId },
    });
    
    if (!preset) {
      return NextResponse.json(
        { error: 'Invalid preset' },
        { status: 400 }
      );
    }
    
    // Estimate cost (2 images for free tier)
    const estimatedCost = estimateJobCost(2);
    
    // Check budget
    const budget = await checkBudget(estimatedCost);
    if (!budget.allowed) {
      return NextResponse.json(
        { 
          error: 'Monthly budget exceeded',
          remaining: budget.remaining,
        },
        { status: 402 }
      );
    }
    
    // Decode and upload image
    const imageBuffer = Buffer.from(validated.image, 'base64');
    const originalUrl = await uploadFile(
      imageBuffer,
      validated.filename,
      validated.contentType
    );
    
    // Create job
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24);
    
    const job = await prisma.job.create({
      data: {
        presetId: validated.presetId,
        originalUrl,
        ipHash,
        estimatedCost,
        expiresAt,
      },
    });
    
    // Increment rate limit
    await incrementRateLimit(ipHash);
    
    // Send to Inngest for processing
    await inngest.send({
      name: 'job/generate',
      data: { jobId: job.id },
    });
    
    return NextResponse.json({
      id: job.id,
      shareToken: job.shareToken,
      status: job.status,
    });
  } catch (error) {
    console.error('Error creating job:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request', details: error.errors },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
