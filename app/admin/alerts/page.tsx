'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertCircle, CheckCircle, Clock, MapPin, X } from 'lucide-react';

export default function AlertsPage() {
    const [zones, setZones] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'open' | 'resolved'>('open');

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 5000);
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

    const resolveAlert = async (alertId: string) => {
        try {
            await fetch(`/api/alerts/${alertId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: 'RESOLVED' })
            });
            fetchData();
        } catch (e) {
            console.error('Error resolving alert', e);
        }
    };

    const allAlerts = zones.flatMap(zone =>
        zone.alerts.map((alert: any) => ({
            ...alert,
            zoneName: zone.name
        }))
    );

    const filteredAlerts = allAlerts.filter(alert => {
        if (filter === 'all') return true;
        if (filter === 'open') return alert.status === 'OPEN';
        if (filter === 'resolved') return alert.status === 'RESOLVED';
        return true;
    });

    const openCount = allAlerts.filter(a => a.status === 'OPEN').length;
    const resolvedCount = allAlerts.filter(a => a.status === 'RESOLVED').length;

    const getSeverityColor = (severity: string) => {
        switch (severity) {
            case 'HIGH': return 'bg-red-100 border-red-500 text-red-700 dark:bg-red-950/20 dark:border-red-800 dark:text-red-400';
            case 'MEDIUM': return 'bg-orange-100 border-orange-500 text-orange-700 dark:bg-orange-950/20 dark:border-orange-800 dark:text-orange-400';
            case 'LOW': return 'bg-yellow-100 border-yellow-500 text-yellow-700 dark:bg-yellow-950/20 dark:border-yellow-800 dark:text-yellow-400';
            default: return 'bg-gray-100 border-gray-500 text-gray-700 dark:bg-gray-950/20 dark:border-gray-800 dark:text-gray-400';
        }
    };

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'LEAK': return '💧';
            case 'LOW_PRESSURE': return '⚠️';
            case 'UNAUTHORIZED_USAGE': return '🚫';
            default: return '❗';
        }
    };

    if (loading) {
        return <div className="flex items-center justify-center h-screen">Loading alerts...</div>;
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Alert Management</h1>
                <p className="text-muted-foreground">Monitor and manage system alerts</p>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card className="border-2 border-red-200 dark:border-red-800">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Open Alerts</CardTitle>
                        <AlertCircle className="h-4 w-4 text-red-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-red-600">{openCount}</div>
                        <p className="text-xs text-muted-foreground">Requires attention</p>
                    </CardContent>
                </Card>

                <Card className="border-2 border-green-200 dark:border-green-800">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Resolved</CardTitle>
                        <CheckCircle className="h-4 w-4 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-green-600">{resolvedCount}</div>
                        <p className="text-xs text-muted-foreground">Successfully handled</p>
                    </CardContent>
                </Card>

                <Card className="border-2 border-blue-200 dark:border-blue-800">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Alerts</CardTitle>
                        <Clock className="h-4 w-4 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-blue-600">{allAlerts.length}</div>
                        <p className="text-xs text-muted-foreground">All time</p>
                    </CardContent>
                </Card>
            </div>

            {/* Filter Buttons */}
            <div className="flex flex-wrap gap-2">
                <Button variant={filter === 'all' ? 'default' : 'outline'} onClick={() => setFilter('all')} size="sm">
                    All ({allAlerts.length})
                </Button>
                <Button variant={filter === 'open' ? 'destructive' : 'outline'} onClick={() => setFilter('open')} size="sm" className={filter === 'open' ? 'bg-red-600' : ''}>
                    Open ({openCount})
                </Button>
                <Button variant={filter === 'resolved' ? 'secondary' : 'outline'} onClick={() => setFilter('resolved')} size="sm" className={filter === 'resolved' ? 'bg-green-100 text-green-700' : ''}>
                    Resolved ({resolvedCount})
                </Button>
                <div className="w-px h-6 bg-gray-300 mx-2 self-center hidden md:block"></div>
                {/* Mock Severity Filters for Demo */}
                <Button variant="outline" size="sm" className="text-red-600 border-red-200 hover:bg-red-50" onClick={() => alert("Filter by High Severity enabled")}>High Priority</Button>
            </div>

            {/* Alerts List */}
            <Card>
                <CardHeader>
                    <CardTitle>
                        {filter === 'all' && 'All Alerts'}
                        {filter === 'open' && 'Open Alerts'}
                        {filter === 'resolved' && 'Resolved Alerts'}
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {filteredAlerts.length === 0 ? (
                        <div className="text-center py-12 text-muted-foreground">
                            <AlertCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                            <p>No {filter !== 'all' ? filter : ''} alerts found</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {filteredAlerts.map((alert) => (
                                <div
                                    key={alert.id}
                                    className={`p-4 rounded-lg border-2 ${getSeverityColor(alert.severity)} transition-all`}
                                >
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className="text-2xl">{getTypeIcon(alert.type)}</span>
                                                <div>
                                                    <h3 className="font-semibold text-lg">
                                                        {alert.type.replace(/_/g, ' ')}
                                                    </h3>
                                                    <div className="flex items-center gap-3 text-sm opacity-75">
                                                        <span className="flex items-center gap-1">
                                                            <MapPin className="h-3 w-3" />
                                                            {alert.zoneName}
                                                        </span>
                                                        <span className="flex items-center gap-1">
                                                            <Clock className="h-3 w-3" />
                                                            {new Date(alert.createdAt).toLocaleString()}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <p className="text-sm ml-10">{alert.message}</p>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${alert.severity === 'HIGH' ? 'bg-red-600 text-white' :
                                                alert.severity === 'MEDIUM' ? 'bg-orange-500 text-white' :
                                                    'bg-yellow-500 text-white'
                                                }`}>
                                                {alert.severity}
                                            </span>

                                            {alert.status === 'OPEN' ? (
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => resolveAlert(alert.id)}
                                                    className="bg-white hover:bg-green-50"
                                                >
                                                    <CheckCircle className="h-4 w-4 mr-1" />
                                                    Resolve
                                                </Button>
                                            ) : (
                                                <span className="px-3 py-1 bg-green-100 text-green-700 dark:bg-green-950/20 dark:text-green-400 rounded-full text-xs font-semibold flex items-center gap-1">
                                                    <CheckCircle className="h-3 w-3" />
                                                    Resolved
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
