'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Settings as SettingsIcon, Database, Bell, Users, Shield, Save, RefreshCw } from 'lucide-react';

export default function SettingsPage() {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Settings State
    const [settings, setSettings] = useState({
        updateInterval: 5,
        basePressure: 2.5,
        baseFlowRate: 100
    });

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const res = await fetch('/api/simulation/control');
            const data = await res.json();
            if (data.settings) {
                setSettings(data.settings);
            }
            setLoading(false);
        } catch (e) {
            console.error('Failed to fetch settings', e);
            setLoading(false);
        }
    };

    const saveSettings = async () => {
        setSaving(true);
        try {
            await fetch('/api/simulation/control', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ settings })
            });
            // Simple feedback (in a real app, use a toast)
            alert('Settings saved successfully!');
        } catch (e) {
            console.error('Failed to save settings', e);
            alert('Failed to save settings');
        } finally {
            setSaving(false);
        }
    };

    const handleChange = (field: string, value: any) => {
        setSettings(prev => ({ ...prev, [field]: parseFloat(value) }));
    };

    if (loading) return <div className="p-10 flex justify-center">Loading settings...</div>;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">System Settings</h1>
                    <p className="text-muted-foreground">Configure global simulation parameters</p>
                </div>
                <Button onClick={fetchSettings} variant="outline" size="sm">
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Refresh
                </Button>
            </div>

            {/* Settings Cards */}
            <div className="grid gap-6 md:grid-cols-2">
                {/* Simulation Settings */}
                <Card className="border-blue-200 dark:border-blue-800">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <SettingsIcon className="h-5 w-5 text-blue-600" />
                            Simulation Configuration
                        </CardTitle>
                        <CardDescription>Control the behavior of virtual sensors</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Update Interval (Seconds)</label>
                            <select
                                className="w-full p-2 border rounded-md bg-white dark:bg-gray-800"
                                value={settings.updateInterval}
                                onChange={(e) => handleChange('updateInterval', e.target.value)}
                            >
                                <option value="1">1 second (High Load)</option>
                                <option value="5">5 seconds (Standard)</option>
                                <option value="10">10 seconds</option>
                                <option value="30">30 seconds</option>
                            </select>
                            <p className="text-xs text-muted-foreground">How often sensors generate new data.</p>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Global Base Pressure (Bar)</label>
                            <input
                                type="number"
                                className="w-full p-2 border rounded-md bg-white dark:bg-gray-800"
                                value={settings.basePressure}
                                onChange={(e) => handleChange('basePressure', e.target.value)}
                                step="0.1"
                                min="0"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Global Base Flow Rate (LPM)</label>
                            <input
                                type="number"
                                className="w-full p-2 border rounded-md bg-white dark:bg-gray-800"
                                value={settings.baseFlowRate}
                                onChange={(e) => handleChange('baseFlowRate', e.target.value)}
                            />
                        </div>
                        <Button className="w-full mt-4" onClick={saveSettings} disabled={saving}>
                            <Save className="h-4 w-4 mr-2" />
                            {saving ? 'Saving...' : 'Save Simulation Settings'}
                        </Button>
                    </CardContent>
                </Card>

                {/* Alert Settings (Mock UI for Hackathon) */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Bell className="h-5 w-5" />
                            Alert Configuration
                        </CardTitle>
                        <CardDescription>Manage thresholds (Mock)</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4 opacity-75">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Pressure Drop Threshold (Bar)</label>
                            <input
                                type="number"
                                className="w-full p-2 border rounded-md bg-white dark:bg-gray-800"
                                defaultValue="0.5"
                                disabled
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Alert Debounce Time (seconds)</label>
                            <input
                                type="number"
                                className="w-full p-2 border rounded-md bg-white dark:bg-gray-800"
                                defaultValue="60"
                                disabled
                            />
                        </div>
                        <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-md">
                            <span className="text-sm">Enable Email Notifications</span>
                            <input type="checkbox" className="w-4 h-4" disabled checked />
                        </div>
                        <Button className="w-full" variant="secondary" disabled>Settings Locked (Demo)</Button>
                    </CardContent>
                </Card>

                {/* Database Settings */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Database className="h-5 w-5" />
                            Database Management
                        </CardTitle>
                        <CardDescription>Manage data retention</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="pt-4 space-y-2">
                            <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground mb-4">
                                <div>Sensors: 24 (Active)</div>
                                <div>Readings: 12.4k</div>
                            </div>

                            <Button variant="destructive" className="w-full" onClick={async () => {
                                if (confirm('Reset all system data? This cannot be undone.')) {
                                    await fetch('/api/simulation/reset', { method: 'POST' });
                                    alert('System reset complete');
                                }
                            }}>
                                Factory Reset System
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* User Management */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Users className="h-5 w-5" />
                            User Management
                        </CardTitle>
                        <CardDescription>Current Session</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="bg-blue-50 dark:bg-blue-950/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                            <div className="flex items-center gap-2 mb-2">
                                <Shield className="h-4 w-4 text-blue-600" />
                                <span className="font-semibold text-blue-700 dark:text-blue-400">Admin User</span>
                            </div>
                            <p className="text-sm text-blue-600 dark:text-blue-400">Access Level: Full Control</p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* System Info */}
            <Card>
                <CardHeader>
                    <CardTitle>System Information</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid md:grid-cols-3 gap-4 text-sm">
                        <div>
                            <p className="text-muted-foreground">Version</p>
                            <p className="font-semibold">1.0.0 (Hackathon Demo)</p>
                        </div>
                        <div>
                            <p className="text-muted-foreground">Database</p>
                            <p className="font-semibold">SQLite</p>
                        </div>
                        <div>
                            <p className="text-muted-foreground">Environment</p>
                            <p className="font-semibold">Development</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
