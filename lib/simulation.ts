import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

// Singleton Prisma instance (best practice for Next.js)
const globalForPrisma = global as unknown as { prisma: PrismaClient };
const prisma = globalForPrisma.prisma || new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

const STATE_FILE = path.join(process.cwd(), 'simulation-state.json');

interface SimulationState {
    isRunning: boolean;
    demoMode: boolean;
    settings: {
        basePressure: number;
        baseFlowRate: number;
        updateInterval: number; // in seconds
    };
    activeFaults: {
        type: 'LEAK' | 'LOW_PRESSURE' | 'UNAUTHORIZED_USAGE';
        zoneId?: string; // If null, random
        severity: 'LOW' | 'MEDIUM' | 'HIGH';
    }[];
}

const DEFAULT_STATE: SimulationState = {
    isRunning: false,
    demoMode: false,
    settings: {
        basePressure: 2.5,
        baseFlowRate: 100,
        updateInterval: 5
    },
    activeFaults: [],
};

// --- State Management ---
export function getSimulationState(): SimulationState {
    try {
        if (!fs.existsSync(STATE_FILE)) return DEFAULT_STATE;
        const data = fs.readFileSync(STATE_FILE, 'utf-8');
        const parsed = JSON.parse(data);
        // Merge with default to ensure new fields exist
        return {
            ...DEFAULT_STATE,
            ...parsed,
            settings: { ...DEFAULT_STATE.settings, ...(parsed.settings || {}) }
        };
    } catch (e) {
        return DEFAULT_STATE;
    }
}

export function saveSimulationState(state: SimulationState) {
    fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));
}

// --- Core Logic ---

export async function tickSimulation() {
    const state = getSimulationState();
    if (!state.isRunning) return { status: 'stopped' };

    const sensors = await prisma.sensor.findMany({ include: { pipeline: { include: { zone: true } } } });

    const generatedReadings = [];

    for (const sensor of sensors) {
        let value = 0;
        // Use global settings if not overridden by zone (logic can be enhanced)
        const basePressure = state.settings.basePressure;
        const baseFlow = state.settings.baseFlowRate;

        // Check for active faults in this zone
        const fault = state.activeFaults.find(f => f.zoneId === sensor.pipeline.zoneId || !f.zoneId);

        if (sensor.type === 'PRESSURE') {
            // Use expected pressure from zone if available, otherwise global base
            const zoneRefPressure = sensor.pipeline.zone.expectedPressure || basePressure;
            value = zoneRefPressure + (Math.random() * 0.2 - 0.1); // Noise +/- 0.1

            if (fault) {
                if (fault.type === 'LEAK') value -= (fault.severity === 'HIGH' ? 1.5 : 0.8);
                if (fault.type === 'LOW_PRESSURE') value -= 0.5;
            }

            // Sanity check
            if (value < 0) value = 0;
        }
        else if (sensor.type === 'FLOW') {
            value = baseFlow + (Math.random() * 10 - 5); // Noise +/- 5

            if (fault) {
                if (fault.type === 'LEAK') value += (fault.severity === 'HIGH' ? 50 : 20); // Leak increases flow
                if (fault.type === 'UNAUTHORIZED_USAGE') value += 80;
            }
        }

        // Save Reading
        const reading = await prisma.sensorReading.create({
            data: {
                sensorId: sensor.id,
                value: parseFloat(value.toFixed(2)),
            }
        });
        generatedReadings.push(reading);

        // --- ANALYTICS & ALERTS ---
        // Pressure Loss Check
        if (sensor.type === 'PRESSURE') {
            const zoneRefPressure = sensor.pipeline.zone.expectedPressure || basePressure;
            const pressureLoss = zoneRefPressure - value;
            const threshold = 0.5; // Bar

            if (pressureLoss > threshold) {
                // Check if alert exists recently (debounce)
                const recentAlert = await prisma.alert.findFirst({
                    where: {
                        zoneId: sensor.pipeline.zone.id,
                        type: 'LOW_PRESSURE',
                        status: 'OPEN',
                        createdAt: { gt: new Date(Date.now() - 60000) } // 1 min debounce
                    }
                });

                if (!recentAlert) {
                    await prisma.alert.create({
                        data: {
                            zoneId: sensor.pipeline.zone.id,
                            type: 'LOW_PRESSURE',
                            severity: pressureLoss > 1.0 ? 'HIGH' : 'MEDIUM',
                            message: `Pressure drop detected: ${pressureLoss.toFixed(2)} Bar loss`,
                            status: 'OPEN',
                        }
                    });
                }
            }
        }
    }

    return { status: 'ticked', readings: generatedReadings.length };
}
