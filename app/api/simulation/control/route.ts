import { NextResponse } from 'next/server';
import { getSimulationState, saveSimulationState } from '@/lib/simulation';

export async function GET() {
    return NextResponse.json(getSimulationState());
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const currentState = getSimulationState();
        // Merge updates
        const newState = { ...currentState, ...body };
        saveSimulationState(newState);
        return NextResponse.json(newState);
    } catch (error) {
        return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }
}
