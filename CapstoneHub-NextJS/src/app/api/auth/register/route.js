import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword } from '@/lib/auth';
import { registerSchema } from '@/lib/validations';

export async function POST(req) {
  try {
    const body = await req.json();
    if (body?.role === 'ADMIN') {
      return NextResponse.json(
        { error: 'Administrator accounts cannot be self-registered.' },
        { status: 403 }
      );
    }

    const result = registerSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Invalid input fields', details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { email, password, name, role, department } = result.data;

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 409 });
    }

    const passwordHash = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        email,
        name,
        passwordHash,
        role,
        accountStatus: 'PENDING',
        department,
      },
    });

    return NextResponse.json(
      {
        message: 'Registration submitted! An administrator must approve your account and role before you can sign in.',
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          accountStatus: user.accountStatus,
          department: user.department,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
