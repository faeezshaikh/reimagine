'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

interface Preset {
  id: string;
  name: string;
  description: string;
  category: string;
}

export default function CreatePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const type = searchParams.get('type') || 'room';
  
  const [presets, setPresets] = useState<Preset[]>([]);
  const [selectedPreset, setSelectedPreset] = useState<string>('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // In a real app, fetch presets from API
    // For now, hardcode based on type
    const roomPresets: Preset[] = [
      { id: 'modern-minimal', name: 'Modern Minimal', description: 'Clean lines, neutral palette', category: 'room' },
      { id: 'scandinavian-cozy', name: 'Scandinavian Cozy', description: 'Warm woods, natural textures', category: 'room' },
      { id: 'industrial-loft', name: 'Industrial Loft', description: 'Exposed brick, metal accents', category: 'room' },
      { id: 'japandi', name: 'Japandi', description: 'Japanese minimalism meets Scandinavian warmth', category: 'room' },
      { id: 'mid-century-modern', name: 'Mid-Century Modern', description: 'Retro 50s-60s design', category: 'room' },
    ];

    const gardenPresets: Preset[] = [
      { id: 'modern-minimal-landscape', name: 'Modern Minimal Landscape', description: 'Geometric beds, structural plants', category: 'garden' },
      { id: 'mediterranean-garden', name: 'Mediterranean Garden', description: 'Drought-tolerant plants, terracotta', category: 'garden' },
      { id: 'english-cottage-garden', name: 'English Cottage Garden', description: 'Lush perennials, climbing roses', category: 'garden' },
      { id: 'zen-garden', name: 'Zen Garden', description: 'Raked gravel, bonsai, bamboo', category: 'garden' },
      { id: 'desert-xeriscape', name: 'Desert Xeriscape', description: 'Cacti, succulents, water-wise', category: 'garden' },
    ];

    setPresets(type === 'room' ? roomPresets : gardenPresets);
  }, [type]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError('Image must be smaller than 10MB');
      return;
    }

    // Validate file type
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Only JPG, PNG, and WebP images are supported');
      return;
    }

    setImageFile(file);
    setError('');

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    if (!imageFile || !selectedPreset) {
      setError('Please select an image and a style');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Convert image to base64
      const reader = new FileReader();
      reader.readAsDataURL(imageFile);
      
      const base64Image = await new Promise<string>((resolve, reject) => {
        reader.onload = () => {
          const result = reader.result as string;
          const base64 = result.split(',')[1];
          resolve(base64);
        };
        reader.onerror = reject;
      });

      // Create job
      const response = await fetch('/api/jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          presetId: selectedPreset,
          image: base64Image,
          filename: imageFile.name,
          contentType: imageFile.type,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create job');
      }

      // Redirect to job page
      router.push(`/job/${data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="mb-8">
          <Link href="/" className="text-purple-600 hover:text-purple-700 flex items-center gap-2 mb-4">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Home
          </Link>
          <h1 className="text-4xl font-bold mb-2">
            {type === 'room' ? 'Redesign Your Room' : 'Design Your Garden'}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Upload a photo and choose a style to see your space reimagined
          </p>
        </div>

        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Upload Section */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 mb-8">
          <h2 className="text-2xl font-semibold mb-4">1. Upload Your Photo</h2>
          
          {!imagePreview ? (
            <label className="block cursor-pointer">
              <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-12 text-center hover:border-purple-500 transition-colors">
                <svg className="w-16 h-16 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <p className="text-lg mb-2">Click to upload or drag and drop</p>
                <p className="text-sm text-gray-500">JPG, PNG or WebP (max 10MB)</p>
              </div>
              <input
                type="file"
                className="hidden"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
              />
            </label>
          ) : (
            <div className="relative">
              <img src={imagePreview} alt="Preview" className="w-full rounded-lg" />
              <button
                onClick={() => {
                  setImageFile(null);
                  setImagePreview('');
                }}
                className="absolute top-4 right-4 bg-red-600 hover:bg-red-700 text-white rounded-full p-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          )}
        </div>

        {/* Preset Selection */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 mb-8">
          <h2 className="text-2xl font-semibold mb-4">2. Choose a Style</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {presets.map((preset) => (
              <button
                key={preset.id}
                onClick={() => setSelectedPreset(preset.id)}
                className={`p-4 rounded-lg border-2 text-left transition-all ${
                  selectedPreset === preset.id
                    ? 'border-purple-600 bg-purple-50 dark:bg-purple-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-purple-300'
                }`}
              >
                <h3 className="font-semibold mb-1">{preset.name}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">{preset.description}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Generate Button */}
        <button
          onClick={handleSubmit}
          disabled={!imageFile || !selectedPreset || loading}
          className="w-full py-4 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg font-semibold text-lg transition-colors shadow-lg"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Creating...
            </span>
          ) : (
            'Generate Redesign'
          )}
        </button>

        <div className="mt-6 text-center text-sm text-gray-500">
          <p>Free tier: 2 variations • Automatic 24-hour deletion</p>
        </div>
      </div>
    </main>
  );
}
