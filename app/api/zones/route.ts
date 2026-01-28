import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const globalForPrisma = global as unknown as { prisma: PrismaClient };
const prisma = globalForPrisma.prisma || new PrismaClient();

export async function GET() {
    // Fetch Zones with included relations
    const zones = await prisma.zone.findMany({
        include: {
            pipelines: {
                include: {
                    sensors: {
                        include: {
                            readings: {
                                orderBy: { timestamp: 'desc' },
                                take: 1, // Only latest reading
                            }
                        }
                    }
                }
            },
            alerts: {
                where: { status: 'OPEN' }
            }
        }
    });

    return NextResponse.json(zones);
}
