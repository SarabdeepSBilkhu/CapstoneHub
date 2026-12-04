import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function POST(req) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== 'SUPERVISOR' && user.role !== 'ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized: Supervisors and Admins only' }, { status: 403 });
    }

    const { projectId, action, reviewNotes } = await req.json();
    // action: "APPROVE" | "REQUEST_MODIFICATIONS" | "REJECT"

    if (!projectId || !action) {
      return NextResponse.json({ error: 'Missing projectId or action' }, { status: 400 });
    }

    const statusMap = {
      APPROVE: 'SUPERVISOR_APPROVED',
      REQUEST_MODIFICATIONS: 'CHANGES_REQUESTED',
      REJECT: 'ARCHIVED',
    };

    const newStatus = statusMap[action];
    if (!newStatus) {
      return NextResponse.json({ error: 'Invalid supervisor review action' }, { status: 400 });
    }

    const project = await prisma.project.update({
      where: { id: projectId },
      data: {
        status: newStatus,
        ...(reviewNotes !== undefined ? { reviewNotes } : {}),
      },
    });

    const messageMap = {
      APPROVE: 'Supervisor approved! Ready for final Admin approval.',
      REQUEST_MODIFICATIONS: 'Modification request recorded.',
      REJECT: 'Project proposal rejected by supervisor.',
    };

    return NextResponse.json({
      project,
      message: messageMap[action],
    });
  } catch (error) {
    console.error('Supervisor review error:', error);
    return NextResponse.json({ error: 'Failed to submit supervisor review' }, { status: 500 });
  }
}
