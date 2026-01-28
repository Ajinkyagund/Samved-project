import { NextResponse } from 'next/server';
import { tickSimulation } from '@/lib/simulation';

export async function POST() {
    try {
        const result = await tickSimulation();
        return NextResponse.json(result);
    } catch (error) {
        return NextResponse.json({ error: 'Simulation failed' }, { status: 500 });
    }
}
