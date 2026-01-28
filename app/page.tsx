import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowRight, ShieldCheck, Users } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="flex-1 flex flex-col items-center justify-center bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-800 px-4 text-center">
        <div className="bg-blue-600 text-white px-4 py-1 rounded-full text-sm font-medium mb-6 animate-pulse">
          Hackathon 2026 Prototype
        </div>
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-gray-900 dark:text-white mb-6">
          Smart Water <br /> <span className="text-blue-600">Pressure Management</span>
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mb-10">
          AI-driven system ensuring equitable water distribution, leak detection, and transparency for Solapur Municipal Corporation.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md justify-center">
          <Link href="/login">
            <Button size="lg" className="w-full gap-2 text-lg h-12">
              <ShieldCheck className="w-5 h-5" /> Admin Access
            </Button>
          </Link>
          <Link href="/public">
            <Button size="lg" variant="outline" className="w-full gap-2 text-lg h-12">
              <Users className="w-5 h-5" /> Citizen View
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
