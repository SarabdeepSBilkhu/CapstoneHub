import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function POST(req) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Administrators only' }, { status: 403 });
    }

    const { projectId, action, reviewNotes } = await req.json();
    // action: "APPROVE" | "REJECT" | "REQUEST_MODIFICATIONS" | "FINAL_APPROVE"

    if (!projectId || !action) {
      return NextResponse.json({ error: 'Missing projectId or action' }, { status: 400 });
    }

    const statusMap = {
      APPROVE: 'APPROVED',
      REQUEST_MODIFICATIONS: 'CHANGES_REQUESTED',
      REJECT: 'ARCHIVED',
      FINAL_APPROVE: 'IN_PROGRESS',
    };

    const newStatus = statusMap[action] || 'ARCHIVED';

    let updatedProject = await prisma.project.update({
      where: { id: projectId },
      data: {
        status: newStatus,
        ...(reviewNotes !== undefined ? { reviewNotes } : {}),
      },
      ...(action === 'FINAL_APPROVE'
        ? { include: { milestones: { orderBy: { dueDate: 'asc' } } } }
        : {}),
    });

    if (action === 'FINAL_APPROVE' && (!updatedProject.milestones || updatedProject.milestones.length === 0)) {
      const now = Date.now();
      const day = 24 * 60 * 60 * 1000;
      const defaultMilestones = [
        {
          title: 'Project Proposal & Architecture',
          description: 'System architecture, database schema, and technical implementation plan.',
          dueDate: new Date(now + 14 * day),
          weightage: 20,
        },
        {
          title: 'Core Prototype Development',
          description: 'Working core features and primary integration deliverables.',
          dueDate: new Date(now + 35 * day),
          weightage: 30,
        },
        {
          title: 'Testing & Integration',
          description: 'End-to-end verification, bug fixes, and performance validation.',
          dueDate: new Date(now + 56 * day),
          weightage: 25,
        },
        {
          title: 'Final Submission & Viva Defense',
          description: 'Production deployment, final documentation, and viva presentation.',
          dueDate: new Date(now + 75 * day),
          weightage: 25,
        },
      ];

      const createdMilestones = [];
      for (const m of defaultMilestones) {
        const created = await prisma.milestone.create({
          data: {
            projectId,
            title: m.title,
            description: m.description,
            dueDate: m.dueDate,
            weightage: m.weightage,
            status: 'PENDING',
          },
        });
        createdMilestones.push(created);
      }
      updatedProject = { ...updatedProject, milestones: createdMilestones };
    }

    const messageMap = {
      APPROVE: 'Project approved and published to marketplace',
      REQUEST_MODIFICATIONS: 'Modification request sent to sponsor',
      REJECT: 'Project rejected successfully',
      FINAL_APPROVE: 'Final admin approval complete — project is now Active!',
    };

    return NextResponse.json({
      project: updatedProject,
      message: messageMap[action] || 'Project status updated',
    });
  } catch (error) {
    console.error('Project approval error:', error);
    return NextResponse.json({ error: 'Failed to update project status' }, { status: 500 });
  }
}
