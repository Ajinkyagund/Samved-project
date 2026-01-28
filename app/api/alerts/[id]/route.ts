import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const globalForPrisma = global as unknown as { prisma: PrismaClient };
const prisma = globalForPrisma.prisma || new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export async function PATCH(
    req: Request,
    { params }: { params: { id: string } }
) {
    try {
        const body = await req.json();
        const { status } = body;

        const alert = await prisma.alert.update({
            where: { id: params.id },
            data: { status }
        });

        return NextResponse.json(alert);
    } catch (error) {
        console.error('Alert update error:', error);
        return NextResponse.json({ error: 'Failed to update alert' }, { status: 500 });
    }
}
