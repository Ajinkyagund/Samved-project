'use client';

import { useAuth } from '@/components/providers/auth-provider';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, AlertCircle, Settings, LogOut, Map as MapIcon, BarChart3 } from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const { user, logout } = useAuth();
    const pathname = usePathname();

    // Basic role check (client-side only for demo, real app uses middleware)
    if (!user || user.role !== 'ADMIN') {
        return <div className="p-10 text-center">Unauthorized. Please login as Admin. <Link href="/login" className="text-blue-500 underline">Login</Link></div>;
    }

    const navItems = [
        { name: 'Dashboard', href: '/admin', icon: MapIcon },
        { name: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
        { name: 'Alerts', href: '/admin/alerts', icon: AlertCircle },
        { name: 'Settings', href: '/admin/settings', icon: Settings },
    ];

    return (
        <div className="flex h-screen bg-gray-100 dark:bg-gray-900">
            {/* Sidebar */}
            <aside className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col">
                <div className="p-6">
                    <h1 className="text-xl font-bold text-blue-600 dark:text-blue-400">Samved Admin</h1>
                    <p className="text-xs text-gray-500">Water Pressure Mgmt</p>
                </div>

                <nav className="flex-1 px-4 space-y-2">
                    {navItems.map((item) => (
                        <Link key={item.href} href={item.href}>
                            <Button
                                variant={pathname === item.href ? 'secondary' : 'ghost'}
                                className="w-full justify-start gap-2"
                            >
                                <item.icon size={18} />
                                {item.name}
                            </Button>
                        </Link>
                    ))}
                </nav>

                <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex items-center gap-2 mb-4 px-2">
                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                            {user.name.charAt(0)}
                        </div>
                        <div className="text-sm">
                            <p className="font-medium">{user.name}</p>
                            <p className="text-xs text-gray-500">{user.email}</p>
                        </div>
                    </div>
                    <Button variant="outline" className="w-full justify-start gap-2 text-red-500 hover:text-red-600" onClick={logout}>
                        <LogOut size={18} />
                        Logout
                    </Button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto flex flex-col">
                {/* GLOBAL STATUS BAR */}
                <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-2 flex items-center justify-between shadow-sm z-10 sticky top-0">
                    <div className="flex items-center gap-6 text-sm">
                        <div className="flex items-center gap-2">
                            <span className="text-muted-foreground font-medium">System Status:</span>
                            <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-bold text-xs uppercase dark:bg-green-900/30 dark:text-green-400">
                                <span className="w-2 h-2 rounded-full bg-green-600 animate-pulse"></span>
                                Normal
                            </span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-muted-foreground font-medium">Mode:</span>
                            <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-bold text-xs uppercase dark:bg-blue-900/30 dark:text-blue-400">
                                ⚡ Pilot (Digital Twin)
                            </span>
                        </div>
                    </div>
                    <div className="text-xs text-muted-foreground font-mono flex items-center gap-2">
                        <span>Last Sensor Sync:</span>
                        <span className="text-gray-900 dark:text-gray-100 font-bold">
                            {new Date().toLocaleTimeString()} (Simulated)
                        </span>
                    </div>
                </div>

                <div className="p-6 space-y-6">
                    {children}
                </div>
            </main>
        </div>
    );
}
