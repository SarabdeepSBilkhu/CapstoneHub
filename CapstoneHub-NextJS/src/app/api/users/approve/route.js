import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

const ASSIGNABLE_ROLES = ['STUDENT', 'SUPERVISOR', 'EXAMINER', 'SPONSOR'];

export async function POST(req) {
  try {
    const admin = await getCurrentUser();
    if (!admin || admin.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Administrators only' }, { status: 403 });
    }

    const { userId, action, assignedRole } = await req.json();
    // action: "APPROVE" | "REJECT"

    if (!userId || !action) {
      return NextResponse.json({ error: 'Missing userId or action' }, { status: 400 });
    }

    if (assignedRole && !ASSIGNABLE_ROLES.includes(assignedRole)) {
      return NextResponse.json({ error: 'Invalid assignable role' }, { status: 400 });
    }

    const accountStatus = action === 'APPROVE' ? 'APPROVED' : 'REJECTED';

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        accountStatus,
        ...(action === 'APPROVE' && assignedRole ? { role: assignedRole } : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        accountStatus: true,
        department: true,
      },
    });

    return NextResponse.json({
      user: updatedUser,
      message:
        action === 'APPROVE'
          ? `Approved ${updatedUser.name} as ${updatedUser.role}.`
          : `Rejected registration for ${updatedUser.name}.`,
    });
  } catch (error) {
    console.error('User approval error:', error);
    return NextResponse.json({ error: 'Failed to update user registration' }, { status: 500 });
  }
}
