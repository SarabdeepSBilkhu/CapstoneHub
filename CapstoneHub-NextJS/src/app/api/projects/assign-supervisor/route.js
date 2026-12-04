import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function POST(req) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Administrators only' }, { status: 403 });
    }

    const { projectId, supervisorId } = await req.json();
    if (!projectId || !supervisorId) {
      return NextResponse.json({ error: 'Missing projectId or supervisorId' }, { status: 400 });
    }

    const project = await prisma.project.update({
      where: { id: projectId },
      data: {
        supervisorId,
        status: 'SUPERVISOR_REVIEW',
      },
      include: {
        supervisor: true,
      },
    });

    return NextResponse.json({
      project,
      message: `Assigned ${project.supervisor?.name || 'supervisor'} — awaiting supervisor proposal review.`,
    });
  } catch (error) {
    console.error('Assign supervisor error:', error);
    return NextResponse.json({ error: 'Failed to assign supervisor' }, { status: 500 });
  }
}
