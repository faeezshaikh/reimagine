import { inngest } from '../client';
import { prisma } from '@/lib/db';
import { deleteFile } from '@/lib/storage';

export const cleanupOldFilesFunction = inngest.createFunction(
  { id: 'cleanup-old-files' },
  { cron: '0 * * * *' }, // Every hour
  async ({ step }) => {
    const now = new Date();
    
    // Find expired jobs
    const expiredJobs = await step.run('find-expired-jobs', async () => {
      return await prisma.job.findMany({
        where: {
          expiresAt: { lt: now },
          status: { in: ['completed', 'failed'] },
        },
      });
    });
    
    // Delete files for each job
    for (const job of expiredJobs) {
      await step.run(`cleanup-job-${job.id}`, async () => {
        // Delete original
        if (job.originalUrl) {
          try {
            await deleteFile(job.originalUrl);
          } catch (error) {
            console.error(`Failed to delete original for job ${job.id}:`, error);
          }
        }
        
        // Delete generated images
        for (const url of job.generatedUrls) {
          try {
            await deleteFile(url);
          } catch (error) {
            console.error(`Failed to delete generated image for job ${job.id}:`, error);
          }
        }
        
        // Mark URLs as null (keep metadata for analytics)
        await prisma.job.update({
          where: { id: job.id },
          data: {
            originalUrl: null,
            generatedUrls: [],
          },
        });
      });
    }
    
    return { cleanedJobs: expiredJobs.length };
  }
);
