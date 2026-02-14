import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import fs from 'fs/promises';
import path from 'path';
import { nanoid } from 'nanoid';

const STORAGE_TYPE = process.env.STORAGE_TYPE || 'local';
const UPLOADS_DIR = path.join(process.cwd(), 'uploads');

// R2 Client (only initialized if using R2)
let s3Client: S3Client | null = null;
if (STORAGE_TYPE === 'r2' && process.env.R2_ACCOUNT_ID) {
  s3Client = new S3Client({
    region: 'auto',
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID!,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
    },
  });
}

export async function uploadFile(
  file: Buffer,
  filename: string,
  contentType: string
): Promise<string> {
  const fileId = `${nanoid()}-${filename}`;
  
  if (STORAGE_TYPE === 'r2' && s3Client) {
    const bucketName = process.env.R2_BUCKET_NAME!;
    
    await s3Client.send(
      new PutObjectCommand({
        Bucket: bucketName,
        Key: fileId,
        Body: file,
        ContentType: contentType,
      })
    );
    
    // Return public URL
    const publicUrl = process.env.R2_PUBLIC_URL;
    return `${publicUrl}/${fileId}`;
  } else {
    // Local storage
    await fs.mkdir(UPLOADS_DIR, { recursive: true });
    const filepath = path.join(UPLOADS_DIR, fileId);
    await fs.writeFile(filepath, file);
    
    // Return local URL
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    return `${appUrl}/uploads/${fileId}`;
  }
}

export async function deleteFile(url: string): Promise<void> {
  if (STORAGE_TYPE === 'r2' && s3Client) {
    const fileId = url.split('/').pop()!;
    const bucketName = process.env.R2_BUCKET_NAME!;
    
    await s3Client.send(
      new DeleteObjectCommand({
        Bucket: bucketName,
        Key: fileId,
      })
    );
  } else {
    // Local storage
    const fileId = url.split('/').pop()!;
    const filepath = path.join(UPLOADS_DIR, fileId);
    try {
      await fs.unlink(filepath);
    } catch (error) {
      // File might not exist, ignore
    }
  }
}

export async function downloadFromUrl(url: string): Promise<Buffer> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to download: ${response.statusText}`);
  }
  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}
