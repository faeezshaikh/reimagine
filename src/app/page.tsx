import Link from 'next/link';
import BeforeAfterSlider from '@/components/BeforeAfterSlider';

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
            Reimagine Your Space
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
            Transform your rooms and gardens with AI-powered design concepts. 
            Upload a photo and see your space reimagined in stunning new styles.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/create?type=room"
              className="px-8 py-4 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold transition-colors shadow-lg"
            >
              Redesign a Room
            </Link>
            <Link
              href="/create?type=garden"
              className="px-8 py-4 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-colors shadow-lg"
            >
              Design a Garden
            </Link>
          </div>
        </div>

        {/* Example Showcases */}
        <div className="space-y-24 mb-16">
          {/* Room Examples */}
          <div>
            <h2 className="text-3xl font-bold text-center mb-12">
              Room Transformations
            </h2>
            <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
              <div>
                <BeforeAfterSlider
                  beforeImage="https://images.unsplash.com/photo-1505691723518-36a5ac3be353?w=800"
                  afterImage="https://images.unsplash.com/photo-1556912173-46c336c7fd55?w=800"
                  beforeLabel="Before"
                  afterLabel="Modern Minimal"
                />
                <p className="text-center mt-4 text-gray-600 dark:text-gray-400 font-medium">
                  Modern Minimal Style
                </p>
              </div>
              <div>
                <BeforeAfterSlider
                  beforeImage="https://images.unsplash.com/photo-1505691723518-36a5ac3be353?w=800"
                  afterImage="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=800"
                  beforeLabel="Before"
                  afterLabel="Scandinavian"
                />
                <p className="text-center mt-4 text-gray-600 dark:text-gray-400 font-medium">
                  Scandinavian Cozy Style
                </p>
              </div>
            </div>
          </div>

          {/* Garden Examples */}
          <div>
            <h2 className="text-3xl font-bold text-center mb-12">
              Garden Transformations
            </h2>
            <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
              <div>
                <BeforeAfterSlider
                  beforeImage="https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=800"
                  afterImage="https://images.unsplash.com/photo-1558293842-c0fd3db86157?w=800"
                  beforeLabel="Before"
                  afterLabel="Zen Garden"
                />
                <p className="text-center mt-4 text-gray-600 dark:text-gray-400 font-medium">
                  Zen Garden Style
                </p>
              </div>
              <div>
                <BeforeAfterSlider
                  beforeImage="https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=800"
                  afterImage="https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?w=800"
                  beforeLabel="Before"
                  afterLabel="Cottage Garden"
                />
                <p className="text-center mt-4 text-gray-600 dark:text-gray-400 font-medium">
                  English Cottage Garden
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto mb-16">
          <div className="text-center p-6">
            <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="font-semibold text-lg mb-2">Lightning Fast</h3>
            <p className="text-gray-600 dark:text-gray-400">
              Get your redesigned space in minutes, not hours
            </p>
          </div>
          <div className="text-center p-6">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
              </svg>
            </div>
            <h3 className="font-semibold text-lg mb-2">10+ Styles</h3>
            <p className="text-gray-600 dark:text-gray-400">
              From modern minimal to cozy cottage garden
            </p>
          </div>
          <div className="text-center p-6">
            <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h3 className="font-semibold text-lg mb-2">Privacy First</h3>
            <p className="text-gray-600 dark:text-gray-400">
              Your images are automatically deleted after 24 hours
            </p>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="max-w-3xl mx-auto text-center text-sm text-gray-500 dark:text-gray-400 border-t border-gray-200 dark:border-gray-700 pt-8">
          <p className="mb-4">
            <strong>Important:</strong> These are AI-generated concept images only. 
            Always verify feasibility, costs, and safety with qualified professionals 
            before making any changes to your space.
          </p>
          <p>Free tier: 2 variations per upload • 3 uploads per day</p>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-200 dark:border-gray-700 py-8">
        <div className="container mx-auto px-4 text-center text-gray-600 dark:text-gray-400">
          <p>&copy; 2024 Reimagine. Powered by AI.</p>
        </div>
      </footer>
    </main>
  );
}
