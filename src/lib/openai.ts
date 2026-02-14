import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function generateImages(
  imageUrl: string,
  prompt: string,
  n: number = 2
): Promise<string[]> {
  const response = await openai.images.edit({
    image: imageUrl,
    prompt: prompt,
    n: n,
    size: '1024x1024',
    model: 'dall-e-2', // dall-e-2 supports edits; dall-e-3 does not
  });
  
  return response.data.map((img) => img.url!);
}

export { openai };
