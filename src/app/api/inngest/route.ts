import { serve } from 'inngest/next';
import { inngest } from '@/inngest/client';
import { generateImagesFunction } from '@/inngest/functions/generate-images';
import { cleanupOldFilesFunction } from '@/inngest/functions/cleanup-old-files';

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [
    generateImagesFunction,
    cleanupOldFilesFunction,
  ],
});
