'use client';

import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function PublicLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex flex-col h-screen bg-gray-50 dark:bg-gray-900">
            <header className="bg-white dark:bg-gray-800 border-b p-4 flex justify-between items-center shadow-sm">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-500 rounded-full"></div>
                    <h1 className="text-xl font-bold">Solapur Water Info</h1>
                </div>
                <Link href="/login">
                    <Button variant="outline">Official Login</Button>
                </Link>
            </header>
            <main className="flex-1 overflow-auto p-4">
                {children}
            </main>
        </div>
    );
}
