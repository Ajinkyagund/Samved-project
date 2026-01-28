'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Droplets, Clock, AlertTriangle, TrendingUp, MapPin, Phone } from 'lucide-react';
import Link from 'next/link';

export default function PublicDashboard() {
    const [zones, setZones] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedZone, setSelectedZone] = useState<string>('');

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 10000); // Refresh every 10 seconds
        return () => clearInterval(interval);
    }, []);

    const fetchData = async () => {
        try {
            const res = await fetch('/api/zones');
            const data = await res.json();
            setZones(data);
            setLoading(false);
        } catch (e) {
            console.error('Fetch error', e);
        }
    };

    const getPressureStatus = (zone: any) => {
        if (!zone.pipelines || zone.pipelines.length === 0) return 'No Data';

        const latestPressures = zone.pipelines
            .flatMap((p: any) => p.sensors.filter((s: any) => s.type === 'PRESSURE'))
            .map((s: any) => s.readings[s.readings.length - 1]?.value || 0);

        if (latestPressures.length === 0) return 'No Data';

        const avgPressure = latestPressures.reduce((a: number, b: number) => a + b, 0) / latestPressures.length;
        const expected = zone.expectedPressure || 2.5;

        if (avgPressure >= expected * 0.9) return 'Good';
        if (avgPressure >= expected * 0.7) return 'Moderate';
        return 'Low';
    };

    const getPressureColor = (status: string) => {
        switch (status) {
            case 'Good': return 'text-green-600 bg-green-50 border-green-200';
            case 'Moderate': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
            case 'Low': return 'text-red-600 bg-red-50 border-red-200';
            default: return 'text-gray-600 bg-gray-50 border-gray-200';
        }
    };

    const getSupplyTiming = () => {
        const hour = new Date().getHours();
        if (hour >= 6 && hour < 9) return 'Morning Supply (6 AM - 9 AM)';
        if (hour >= 18 && hour < 21) return 'Evening Supply (6 PM - 9 PM)';
        return 'Next Supply: 6:00 AM';
    };

    const filteredZones = selectedZone
        ? zones.filter(z => z.id === selectedZone)
        : zones;

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="text-center">
                    <Droplets className="h-12 w-12 text-blue-500 animate-pulse mx-auto mb-4" />
                    <p className="text-lg">Loading water supply data...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-800">
            {/* Header */}
            <div className="bg-blue-600 text-white py-8 px-4 shadow-lg">
                <div className="max-w-6xl mx-auto">
                    <div className="flex items-center justify-between flex-wrap gap-4">
                        <div>
                            <h1 className="text-4xl font-bold mb-2">Solapur Water Supply</h1>
                            <p className="text-blue-100">Citizen Transparency Dashboard</p>
                        </div>
                        <Link href="/">
                            <Button variant="outline" className="bg-white text-blue-600 hover:bg-blue-50">
                                Back to Home
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>

            <div className="max-w-6xl mx-auto p-6 space-y-6">
                {/* Supply Timing Card */}
                <Card className="border-2 border-blue-200 bg-blue-50/50 dark:bg-blue-950/20">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-blue-700 dark:text-blue-400">
                            <Clock className="h-6 w-6" />
                            Current Supply Status
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-blue-900 dark:text-blue-300">{getSupplyTiming()}</div>
                        <p className="text-sm text-blue-600 dark:text-blue-400 mt-2">
                            Water supply is provided twice daily. Check your area status below.
                        </p>
                    </CardContent>
                </Card>

                {/* Zone Filter */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <MapPin className="h-5 w-5" />
                            Select Your Area
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <select
                            className="w-full p-3 border-2 rounded-lg bg-white dark:bg-gray-800 text-lg"
                            value={selectedZone}
                            onChange={(e) => setSelectedZone(e.target.value)}
                        >
                            <option value="">All Areas</option>
                            {zones.map(zone => (
                                <option key={zone.id} value={zone.id}>{zone.name}</option>
                            ))}
                        </select>
                    </CardContent>
                </Card>

                {/* Zone Status Cards */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {filteredZones.map(zone => {
                        const status = getPressureStatus(zone);
                        const activeAlerts = zone.alerts.filter((a: any) => a.status === 'OPEN').length;

                        return (
                            <Card key={zone.id} className={`border-2 ${getPressureColor(status)}`}>
                                <CardHeader>
                                    <CardTitle className="text-lg">{zone.name}</CardTitle>
                                    <CardDescription>Ward/Zone Information</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-medium">Pressure Status:</span>
                                        <span className={`font-bold text-lg ${status === 'Good' ? 'text-green-600' :
                                            status === 'Moderate' ? 'text-yellow-600' :
                                                'text-red-600'
                                            }`}>
                                            {status}
                                        </span>
                                    </div>

                                    {activeAlerts > 0 && (
                                        <div className="flex items-center gap-2 p-2 bg-red-100 dark:bg-red-900/20 rounded border border-red-300 dark:border-red-800">
                                            <AlertTriangle className="h-4 w-4 text-red-600" />
                                            <span className="text-sm text-red-700 dark:text-red-400">
                                                {activeAlerts} Active Issue{activeAlerts > 1 ? 's' : ''}
                                            </span>
                                        </div>
                                    )}

                                    <div className="pt-2 border-t">
                                        <div className="text-xs text-gray-600 dark:text-gray-400">
                                            Expected Pressure: {zone.expectedPressure || 2.5} Bar
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>

                {/* Transparency Information */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <TrendingUp className="h-5 w-5 text-blue-600" />
                            Water Distribution Transparency
                        </CardTitle>
                        <CardDescription>
                            Solapur Municipal Corporation is committed to equitable water distribution
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid md:grid-cols-3 gap-4">
                            <div className="text-center p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
                                <div className="text-3xl font-bold text-blue-600">{zones.length}</div>
                                <div className="text-sm text-gray-600 dark:text-gray-400">Zones Monitored</div>
                            </div>
                            <div className="text-center p-4 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
                                <div className="text-3xl font-bold text-green-600">
                                    {zones.filter(z => getPressureStatus(z) === 'Good').length}
                                </div>
                                <div className="text-sm text-gray-600 dark:text-gray-400">Zones with Good Pressure</div>
                            </div>
                            <div className="text-center p-4 bg-orange-50 dark:bg-orange-950/20 rounded-lg border border-orange-200 dark:border-orange-800">
                                <div className="text-3xl font-bold text-orange-600">
                                    {zones.reduce((acc, z) => acc + z.alerts.filter((a: any) => a.status === 'OPEN').length, 0)}
                                </div>
                                <div className="text-sm text-gray-600 dark:text-gray-400">Active Issues</div>
                            </div>
                        </div>

                        <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border">
                            <h4 className="font-semibold mb-2">About This System</h4>
                            <p className="text-sm text-gray-700 dark:text-gray-300">
                                This dashboard provides real-time water pressure monitoring across Solapur city.
                                The system uses virtual sensors to ensure equitable distribution and detect issues
                                like leaks and low pressure. Data is updated every 5-10 seconds for transparency.
                            </p>
                        </div>
                    </CardContent>
                </Card>

                {/* Report Issue Section */}
                <Card className="border-2 border-orange-200 dark:border-orange-800">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-orange-700 dark:text-orange-400">
                            <AlertTriangle className="h-5 w-5" />
                            Report Water Issue
                        </CardTitle>
                        <CardDescription>
                            Experiencing low pressure or other water supply issues? Let us know.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            <select className="w-full p-2 border rounded-md bg-white dark:bg-gray-800">
                                <option value="">Select Your Area</option>
                                {zones.map(zone => (
                                    <option key={zone.id} value={zone.id}>{zone.name}</option>
                                ))}
                            </select>
                            <select className="w-full p-2 border rounded-md bg-white dark:bg-gray-800">
                                <option value="">Select Issue Type</option>
                                <option value="low_pressure">Low Pressure</option>
                                <option value="no_supply">No Water Supply</option>
                                <option value="leak">Suspected Leak</option>
                                <option value="other">Other</option>
                            </select>
                            <textarea
                                className="w-full p-2 border rounded-md bg-white dark:bg-gray-800"
                                rows={3}
                                placeholder="Describe the issue (optional)"
                            />
                            <Button className="w-full" size="lg">
                                Submit Report
                            </Button>
                            <p className="text-xs text-gray-500 text-center">
                                Reports are reviewed by SMC officials and help improve service
                            </p>
                        </div>
                    </CardContent>
                </Card>

                {/* Contact Information */}
                <Card className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-center gap-3 text-center">
                            <Phone className="h-6 w-6 text-blue-600" />
                            <div>
                                <div className="font-semibold text-gray-700 dark:text-gray-300">SMC Water Helpline</div>
                                <div className="text-2xl font-bold text-blue-600">1800-22-3344</div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Footer */}
                <div className="text-center py-6 border-t mt-8">
                    <div className="mb-4">
                        <div className="inline-flex items-center gap-4 bg-white dark:bg-gray-800 px-6 py-3 rounded-full shadow-sm border">
                            <div className="text-center px-4 border-r">
                                <div className="text-2xl font-bold text-green-600">98%</div>
                                <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Reliability Score</div>
                            </div>
                            <div className="text-center px-4">
                                <div className="text-2xl font-bold text-blue-600">A+</div>
                                <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Transparency</div>
                            </div>
                        </div>
                    </div>
                    <p className="font-semibold text-gray-900 dark:text-gray-100">Powered by Smart Monitoring – Solapur Pilot</p>
                    <p className="text-xs text-gray-500 mt-1">
                        Data updated in real-time • Last refresh: {new Date().toLocaleTimeString()}
                    </p>
                </div>
            </div>
        </div>
    );
}

