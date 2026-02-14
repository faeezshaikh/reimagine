import { inngest } from '../client';
import { prisma } from '@/lib/db';
import { uploadFile } from '@/lib/storage';
import { recordSpend } from '@/lib/budget';

const HORDE_API_BASE = 'https://stablehorde.net/api/v2';
const HORDE_API_KEY = '0000000000'; // Anonymous key (free, no signup)

// Submit an image generation request to AI Horde
async function submitHordeGeneration(prompt: string): Promise<string> {
  const response = await fetch(`${HORDE_API_BASE}/generate/async`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': HORDE_API_KEY,
    },
    body: JSON.stringify({
      prompt,
      params: {
        width: 1024,
        height: 1024,
        steps: 25,
        cfg_scale: 7,
      },
      nsfw: false,
      models: ['AlbedoBase XL (SDXL)'],
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`AI Horde submit error: ${response.status} ${text}`);
  }

  const data = await response.json();
  return data.id;
}

// Poll until the generation is complete (with timeout)
async function waitForHordeResult(jobId: string, maxWaitMs = 120000): Promise<string[]> {
  const startTime = Date.now();

  while (Date.now() - startTime < maxWaitMs) {
    const checkResponse = await fetch(`${HORDE_API_BASE}/generate/check/${jobId}`);
    const checkData = await checkResponse.json();

    if (checkData.done) {
      // Fetch the full status with image URLs
      const statusResponse = await fetch(`${HORDE_API_BASE}/generate/status/${jobId}`);
      const statusData = await statusResponse.json();

      return (statusData.generations || [])
        .map((gen: { img: string }) => gen.img)
        .filter(Boolean);
    }

    if (checkData.faulted) {
      throw new Error('AI Horde generation faulted');
    }

    // Wait 3 seconds before next poll
    await new Promise(resolve => setTimeout(resolve, 3000));
  }

  throw new Error('AI Horde generation timed out');
}

// Download an image from a URL and return as Buffer
async function downloadImage(url: string): Promise<Buffer> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to download image: ${response.status}`);
  }
  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

export const generateImagesFunction = inngest.createFunction(
  { id: 'generate-images' },
  { event: 'job/generate' },
  async ({ event, step }) => {
    const { jobId } = event.data;

    // Update status to processing
    await step.run('update-status-processing', async () => {
      await prisma.job.update({
        where: { id: jobId },
        data: { status: 'processing' },
      });
    });

    const job = await step.run('fetch-job', async () => {
      return await prisma.job.findUnique({
        where: { id: jobId },
        include: { preset: true },
      });
    });

    if (!job) {
      throw new Error(`Job ${jobId} not found`);
    }

    try {
      // Generate images using AI Horde (free, no signup needed)
      // Submit 2 separate generation requests for 2 variations
      const storedUrls = await step.run('generate-and-store-images', async () => {
        const prompt1 = `${job.preset.prompt}. Photorealistic ${job.preset.category} design concept, high quality, detailed`;
        const prompt2 = `${job.preset.prompt}. Photorealistic ${job.preset.category} design concept, alternative interpretation, high quality`;

        // Submit both generation requests
        const [hordeId1, hordeId2] = await Promise.all([
          submitHordeGeneration(prompt1),
          submitHordeGeneration(prompt2),
        ]);

        // Wait for both to complete
        const [urls1, urls2] = await Promise.all([
          waitForHordeResult(hordeId1),
          waitForHordeResult(hordeId2),
        ]);

        const generatedUrls = [...urls1, ...urls2];

        if (generatedUrls.length === 0) {
          throw new Error('No images were generated');
        }

        // Download and re-upload to our storage
        const stored: string[] = [];
        for (let i = 0; i < generatedUrls.length; i++) {
          const imgBuffer = await downloadImage(generatedUrls[i]);
          const url = await uploadFile(imgBuffer, `generated-${i}.png`, 'image/png');
          stored.push(url);
        }

        return stored;
      });

      // Cost is $0 since AI Horde is free
      const actualCost = 0;

      // Update job with results
      await step.run('update-job-success', async () => {
        await prisma.job.update({
          where: { id: jobId },
          data: {
            status: 'completed',
            generatedUrls: storedUrls,
            actualCost,
            completedAt: new Date(),
          },
        });
      });

      // Record spend (will be $0)
      await step.run('record-spend', async () => {
        await recordSpend(actualCost);
      });

      return { success: true, generatedCount: storedUrls.length };
    } catch (error) {
      // Handle error
      await step.run('update-job-failed', async () => {
        await prisma.job.update({
          where: { id: jobId },
          data: {
            status: 'failed',
            errorMessage: error instanceof Error ? error.message : 'Unknown error',
            completedAt: new Date(),
          },
        });
      });

      throw error;
    }
  }
);
