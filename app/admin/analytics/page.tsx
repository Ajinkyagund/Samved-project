'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
    LineChart, Line, BarChart, Bar, AreaChart, Area, ScatterChart, Scatter,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine
} from 'recharts';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowUpRight, ArrowDownRight, Activity, Percent, ShieldCheck } from 'lucide-react';

export default function AnalyticsPage() {
    const [zones, setZones] = useState<any[]>([]);
    const [selectedSensor, setSelectedSensor] = useState<string>('');
    const [chartData, setChartData] = useState<any[]>([]);
    const [zoneStats, setZoneStats] = useState<any[]>([]);
    const [systemHealth, setSystemHealth] = useState<any>({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Initial Data Load
        Promise.all([
            fetch('/api/zones').then(res => res.json()),
            fetch('/api/analytics/stats').then(res => res.json())
        ]).then(([zonesData, statsData]) => {
            setZones(zonesData);
            setZoneStats(statsData.zoneStats);
            setSystemHealth(statsData.systemHealth);

            // Auto select first pressure sensor
            if (zonesData.length > 0 && zonesData[0].pipelines.length > 0) {
                const sensor = zonesData[0].pipelines[0].sensors.find((s: any) => s.type === 'PRESSURE');
                if (sensor) setSelectedSensor(sensor.id);
            }
            setLoading(false);
        });

        // Periodic Refresh
        const interval = setInterval(() => {
            fetch('/api/analytics/stats').then(res => res.json()).then(data => {
                setZoneStats(data.zoneStats);
                setSystemHealth(data.systemHealth);
            });
        }, 5000);

        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (!selectedSensor) return;

        // Fetch history for selected sensor
        const fetchHistory = () => {
            fetch(`/api/analytics/history?sensorId=${selectedSensor}`)
                .then(res => res.json())
                .then(data => {
                    setChartData(data.map((d: any) => ({
                        time: new Date(d.timestamp).toLocaleTimeString(),
                        value: d.value,
                        expected: 2.5 // Baseline
                    })));
                });
        };

        fetchHistory();
        const interval = setInterval(fetchHistory, 5000);
        return () => clearInterval(interval);
    }, [selectedSensor]);

    if (loading) return <div className="p-10 flex justify-center">Loading Analytics Engine...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Advanced Analytics</h1>
                    <p className="text-muted-foreground">Deep dive into system performance and equity metrics</p>
                </div>
                <div className="flex gap-2">
                    <Select onValueChange={setSelectedSensor} value={selectedSensor}>
                        <SelectTrigger className="w-[280px]">
                            <SelectValue placeholder="Select Sensor for Analysis" />
                        </SelectTrigger>
                        <SelectContent>
                            {zones.map((zone) => (
                                zone.pipelines.map((pipe: any) =>
                                    pipe.sensors.map((s: any) => (
                                        <SelectItem key={s.id} value={s.id}>
                                            {zone.name} - {s.type} ({s.id.slice(0, 4)})
                                        </SelectItem>
                                    ))
                                )
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* KPI Overview and "How it Works" */}
            <div className="grid gap-6 md:grid-cols-4">
                <Card className="md:col-span-3">
                    <div className="grid grid-cols-4 gap-4 p-6">
                        <div className="space-y-1">
                            <span className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <ShieldCheck className="h-4 w-4 text-green-500" />
                                Avg Equity Score
                            </span>
                            <div className="text-2xl font-bold flex items-center gap-2">
                                {systemHealth.avgEquityScore || 0}/100
                                <span className="text-xs font-normal bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full flex items-center">
                                    ↑ 2%
                                </span>
                            </div>
                        </div>
                        <div className="space-y-1">
                            <span className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <Activity className="h-4 w-4 text-red-500" />
                                Critical Zones
                            </span>
                            <div className="text-2xl font-bold text-red-600 flex items-center gap-2">
                                {systemHealth.criticalZones || 0}
                                {systemHealth.criticalZones > 0 && <span className="text-xs font-normal bg-red-100 text-red-700 px-1.5 py-0.5 rounded-full">ACTION REQ</span>}
                            </div>
                        </div>
                        <div className="space-y-1">
                            <span className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <Percent className="h-4 w-4 text-blue-500" />
                                Leak Confidence
                            </span>
                            <div className="text-2xl font-bold">94.2%</div>
                        </div>
                        <div className="space-y-1">
                            <span className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <ArrowUpRight className="h-4 w-4 text-green-500" />
                                Efficiency
                            </span>
                            <div className="text-2xl font-bold text-green-600 flex items-center gap-2">
                                +12%
                                <ArrowUpRight className="h-4 w-4" />
                            </div>
                        </div>
                    </div>
                </Card>

                <Card className="bg-blue-50 dark:bg-blue-900/10 border-blue-200 dark:border-blue-800">
                    <CardHeader className="pb-2 pt-4 px-4">
                        <CardTitle className="text-sm text-blue-700 dark:text-blue-300 flex items-center gap-2">
                            <Activity className="h-4 w-4" />
                            How This Works
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="px-4 pb-4 text-xs space-y-2 text-blue-900 dark:text-blue-200">
                        <div className="flex justify-between">
                            <span>Expected Pressure:</span>
                            <span className="font-bold">2.5 Bar</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Leak Threshold:</span>
                            <span className="font-bold">&lt; 1.5 Bar</span>
                        </div>
                        <p className="mt-2 opacity-80 pt-2 border-t border-blue-200 dark:border-blue-700">
                            System compares real-time sensor data against hydraulic models to detect anomalies instantly.
                        </p>
                    </CardContent>
                </Card>
            </div>

            <Tabs defaultValue="pressure" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="pressure">Pressure Analysis</TabsTrigger>
                    <TabsTrigger value="equity">Equity & Fairness</TabsTrigger>
                    <TabsTrigger value="leaks">Leak Detection AI</TabsTrigger>
                </TabsList>

                {/* TAB 1: Pressure Analysis */}
                <TabsContent value="pressure" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Real-time Pressure Monitoring</CardTitle>
                            <CardDescription>
                                Live data stream from sensor <span className="font-mono">{selectedSensor.slice(0, 8)}</span>
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="h-[400px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={chartData}>
                                    <defs>
                                        <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="time" />
                                    <YAxis domain={[0, 6]} />
                                    <Tooltip />
                                    <Legend />
                                    <Area type="monotone" dataKey="value" stroke="#3b82f6" fillOpacity={1} fill="url(#colorValue)" name="Actual Pressure (Bar)" />
                                    <Line type="monotone" dataKey="expected" stroke="#ff7300" strokeDasharray="5 5" name="Expected Baseline" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* TAB 2: Equity & Fairness */}
                <TabsContent value="equity" className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                        <Card className="col-span-2">
                            <CardHeader>
                                <CardTitle>Zone Equity Score Ranking</CardTitle>
                                <CardDescription>Comparison of water distribution fairness across zones</CardDescription>
                            </CardHeader>
                            <CardContent className="h-[400px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={zoneStats} layout="vertical">
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis type="number" domain={[0, 100]} />
                                        <YAxis dataKey="name" type="category" width={100} />
                                        <Tooltip />
                                        <Legend />
                                        <Bar dataKey="score" fill="#10b981" name="Equity Score (0-100)" radius={[0, 4, 4, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                {/* TAB 3: Leak Detection AI */}
                <TabsContent value="leaks" className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Flow vs Pressure Correlation</CardTitle>
                                <CardDescription>Anomaly detection visualization</CardDescription>
                            </CardHeader>
                            <CardContent className="h-[300px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                                        <CartesianGrid />
                                        <XAxis type="number" dataKey="x" name="Pressure" unit="bar" />
                                        <YAxis type="number" dataKey="y" name="Flow" unit="LPM" />
                                        <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                                        <Scatter name="Normal Operation" data={[{ x: 2.5, y: 100 }, { x: 2.4, y: 102 }, { x: 2.6, y: 98 }]} fill="#8884d8" />
                                        <Scatter name="Leak Events" data={[{ x: 1.2, y: 150 }, { x: 1.0, y: 160 }]} fill="#ff0000" shape="cross" />
                                    </ScatterChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Leak Confidence AI</CardTitle>
                                <CardDescription>Probability of active leaks per zone</CardDescription>
                            </CardHeader>
                            <CardContent className="h-[300px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={zoneStats}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="name" />
                                        <YAxis />
                                        <Tooltip />
                                        <ReferenceLine y={80} label="Critical Threshold" stroke="red" strokeDasharray="3 3" />
                                        <Bar dataKey="openAlerts" fill="#ef4444" name="Active Leak Alerts" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
}
