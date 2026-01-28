import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const globalForPrisma = global as unknown as { prisma: PrismaClient };
const prisma = globalForPrisma.prisma || new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export async function GET() {
    try {
        const zones = await prisma.zone.findMany({
            include: {
                pipelines: {
                    include: {
                        sensors: true
                    }
                },
                alerts: true
            }
        });

        const zoneStats = await Promise.all(zones.map(async (zone) => {
            // Calculate Equity Score (Mock logic for hackathon)
            // Factors: Alert count, avg pressure deviation

            // Get latest readings for all sensors in zone
            let totalPressure = 0;
            let pressureSensors = 0;
            let efficiency = 100;

            for (const pipe of zone.pipelines) {
                for (const sensor of pipe.sensors) {
                    if (sensor.type === 'PRESSURE') {
                        const reading = await prisma.sensorReading.findFirst({
                            where: { sensorId: sensor.id },
                            orderBy: { timestamp: 'desc' }
                        });
                        if (reading) {
                            totalPressure += reading.value;
                            pressureSensors++;
                        }
                    }
                }
            }

            const avgPressure = pressureSensors > 0 ? totalPressure / pressureSensors : 0;
            const openAlerts = zone.alerts.filter(a => a.status === 'OPEN').length;

            // Penalty for alerts
            let score = 100 - (openAlerts * 10);

            // Penalty for low pressure
            if (avgPressure < 1.5) score -= 20;
            if (avgPressure < 0.5) score -= 40;

            if (score < 0) score = 0;

            return {
                id: zone.id,
                name: zone.name,
                score: Math.round(score),
                avgPressure: parseFloat(avgPressure.toFixed(2)),
                openAlerts,
                efficiency: score > 90 ? 'Excellent' : score > 70 ? 'Good' : 'Critical'
            };
        }));

        const systemHealth = {
            avgEquityScore: Math.round(zoneStats.reduce((acc, z) => acc + z.score, 0) / (zoneStats.length || 1)),
            totalAlerts: zoneStats.reduce((acc, z) => acc + z.openAlerts, 0),
            criticalZones: zoneStats.filter(z => z.score < 70).length
        };

        return NextResponse.json({ zoneStats, systemHealth });
    } catch (error) {
        console.error('Analytics stats error:', error);
        return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
    }
}
