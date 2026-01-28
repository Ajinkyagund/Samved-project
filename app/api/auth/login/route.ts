import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const globalForPrisma = global as unknown as { prisma: PrismaClient };
const prisma = globalForPrisma.prisma || new PrismaClient();

export async function POST(req: Request) {
    try {
        const { email, password } = await req.json();

        const user = await prisma.user.findUnique({
            where: { email },
        });

        if (!user) { // Security: Don't reveal user existence
            return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
        }

        // In a real app, compare hashed password. For demo, we might have stored plain text 'scrypt:...'
        // If we used the seed logic 'scrypt:admin123', we check strictly or leniently.
        // The seed put 'scrypt:admin123' as the password string.
        // So if user sends 'admin123', we check if stored === 'scrypt:' + input?
        // Or just exact match for simplicity if I seeded plain text?
        // I seeded 'scrypt:admin123'. 
        // Let's expect user to type 'admin123' and we verify.

        const isValid = user.password === `scrypt:${password}` || user.password === password;

        if (!isValid) {
            return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
        }

        // Success - Return User Info (and Set Cookie in headers in a real app)
        // For this simple demo, we return the user and let Frontend handle state.
        const { password: _, ...userWithoutPassword } = user;

        return NextResponse.json({ user: userWithoutPassword });

    } catch (error) {
        return NextResponse.json({ error: 'Login failed' }, { status: 500 });
    }
}
