import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const globalForPrisma = global as unknown as { prisma: PrismaClient };
const prisma = globalForPrisma.prisma || new PrismaClient();

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const sensorId = searchParams.get('sensorId');

    if (!sensorId) {
        // If no sensor specified, fetch aggregated system pressure avg?
        // Or just return error. For demo, let's return latest 100 system-wide readings? 
        // too complex. Let's require sensorId or return empty.
        return NextResponse.json([]);
    }

    const readings = await prisma.sensorReading.findMany({
        where: { sensorId },
        orderBy: { timestamp: 'desc' },
        take: 50,
    });

    return NextResponse.json(readings.reverse()); // Return in chronological order
}
