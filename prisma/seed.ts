import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('Starting seed...');

    // Cleanup
    await prisma.sensorReading.deleteMany();
    await prisma.sensor.deleteMany();
    await prisma.pipeline.deleteMany();
    await prisma.alert.deleteMany();
    await prisma.zone.deleteMany();
    await prisma.user.deleteMany();

    // Create Admin
    const admin = await prisma.user.create({
        data: {
            name: 'Admin User',
            email: 'admin@samved.com',
            password: 'scrypt:admin123', // In real app, hash this properly. strict demo uses text or simple hash
            role: 'ADMIN',
        },
    });

    console.log('Created Admin:', admin.email);

    // Create Zone: Solapur City Center
    const zone1 = await prisma.zone.create({
        data: {
            name: 'Solapur Central',
            coordinates: JSON.stringify([
                [17.6599, 75.9064],
                [17.6650, 75.9064],
                [17.6650, 75.9150],
                [17.6599, 75.9150],
            ]),
            expectedPressure: 2.5, // Bar
            equityScore: 100,
            reliability: 100,
        },
    });

    console.log('Created Zone:', zone1.name);

    // Create Pipeline
    const pipeline1 = await prisma.pipeline.create({
        data: {
            zoneId: zone1.id,
            coordinates: JSON.stringify([
                [17.6610, 75.9080],
                [17.6630, 75.9120],
            ]),
            length: 500, // meters
        },
    });

    // Create Sensors
    // Pressure Sensor at start
    await prisma.sensor.create({
        data: {
            pipelineId: pipeline1.id,
            type: 'PRESSURE',
            status: 'ACTIVE',
        },
    });

    // Flow Sensor at start
    await prisma.sensor.create({
        data: {
            pipelineId: pipeline1.id,
            type: 'FLOW',
            status: 'ACTIVE',
        },
    });

    console.log('Seeding finished.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
