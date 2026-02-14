import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { prisma } from '@/lib/db';

export default async function SharePage({
  params,
}: {
  params: { shareToken: string };
}) {
  const job = await prisma.job.findUnique({
    where: { shareToken: params.shareToken },
    include: {
      preset: {
        select: {
          name: true,
          description: true,
          category: true,
        },
      },
    },
  });

  if (!job || job.status !== 'completed') {
    notFound();
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 py-12">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-3 bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
            Reimagine
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            AI-Powered {job.preset.category === 'room' ? 'Room' : 'Garden'} Design
          </p>
        </div>

        {/* Results */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 mb-8">
          <h2 className="text-2xl font-semibold mb-2">
            {job.preset.name} Style
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-8">
            {job.preset.description}
          </p>

          {/* Original */}
          {job.originalUrl && (
            <div className="mb-8">
              <h3 className="text-lg font-semibold mb-3">Original</h3>
              <div className="relative aspect-[4/3] rounded-lg overflow-hidden">
                <Image
                  src={job.originalUrl}
                  alt="Original"
                  fill
                  className="object-cover"
                />
              </div>
            </div>
          )}

          {/* Generated */}
          <div>
            <h3 className="text-lg font-semibold mb-3">
              Reimagined ({job.generatedUrls.length} variations)
            </h3>
            <div className="grid md:grid-cols-2 gap-6">
              {job.generatedUrls.map((url, index) => (
                <div key={index} className="relative aspect-[4/3] rounded-lg overflow-hidden">
                  <Image
                    src={url}
                    alt={`Variation ${index + 1}`}
                    fill
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Want to reimagine your own space?
          </p>
          <Link
            href="/"
            className="inline-block px-8 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold transition-colors shadow-lg"
          >
            Try Reimagine Free
          </Link>
        </div>

        {/* Disclaimer */}
        <div className="mt-8 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg text-sm text-center">
          <p className="text-yellow-800 dark:text-yellow-200">
            <strong>Remember:</strong> These are AI-generated concept images. 
            Always consult with qualified professionals.
          </p>
        </div>
      </div>
    </main>
  );
}
