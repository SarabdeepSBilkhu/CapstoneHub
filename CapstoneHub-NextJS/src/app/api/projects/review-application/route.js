import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function POST(req) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== 'SPONSOR' && user.role !== 'ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized: Sponsors and Admins only' }, { status: 403 });
    }

    const { projectId, applicationId, action } = await req.json();
    // action: "SHORTLIST" | "SELECT" | "REJECT"

    if (!projectId || !applicationId || !action) {
      return NextResponse.json({ error: 'Missing projectId, applicationId, or action' }, { status: 400 });
    }

    const selectedApp = await prisma.projectApplication.findUnique({
      where: { id: applicationId },
    });

    if (!selectedApp || selectedApp.projectId !== projectId) {
      return NextResponse.json({ error: 'Application not found for this project' }, { status: 404 });
    }

    if (action === 'SELECT') {
      await prisma.projectApplication.updateMany({
        where: { projectId, id: { not: applicationId } },
        data: { status: 'REJECTED', reviewedAt: new Date() },
      });

      const updatedApp = await prisma.projectApplication.update({
        where: { id: applicationId },
        data: { status: 'ACCEPTED', reviewedAt: new Date() },
      });

      const updatedProject = await prisma.project.update({
        where: { id: projectId },
        data: {
          allocatedTeamId: selectedApp.teamId,
          status: 'ALLOCATED',
        },
      });

      return NextResponse.json({
        application: updatedApp,
        project: updatedProject,
        message: 'Team selected! Awaiting Admin supervisor assignment.',
      });
    }

    const newStatus = action === 'SHORTLIST' ? 'SHORTLISTED' : 'REJECTED';
    const updatedApp = await prisma.projectApplication.update({
      where: { id: applicationId },
      data: { status: newStatus, reviewedAt: new Date() },
    });

    return NextResponse.json({
      application: updatedApp,
      message: action === 'SHORTLIST' ? 'Team shortlisted for review.' : 'Application rejected.',
    });
  } catch (error) {
    console.error('Review application error:', error);
    return NextResponse.json({ error: 'Failed to review application' }, { status: 500 });
  }
}
