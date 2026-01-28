import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const globalForPrisma = global as unknown as { prisma: PrismaClient };
const prisma = globalForPrisma.prisma || new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export async function POST() {
    try {
        // Clear all open alerts
        await prisma.alert.updateMany({
            where: { status: 'OPEN' },
            data: { status: 'RESOLVED' }
        });

        // Optionally clear old sensor readings (keep last 100 per sensor)
        const sensors = await prisma.sensor.findMany();
        for (const sensor of sensors) {
            const readings = await prisma.sensorReading.findMany({
                where: { sensorId: sensor.id },
                orderBy: { timestamp: 'desc' },
                skip: 100
            });

            if (readings.length > 0) {
                await prisma.sensorReading.deleteMany({
                    where: {
                        id: { in: readings.map(r => r.id) }
                    }
                });
            }
        }

        return NextResponse.json({ status: 'reset_complete', message: 'System reset successfully' });
    } catch (error) {
        console.error('Reset error:', error);
        return NextResponse.json({ error: 'Reset failed' }, { status: 500 });
    }
}
