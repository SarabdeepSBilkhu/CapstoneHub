import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function POST(req) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== 'EXAMINER' && user.role !== 'ADMIN')) {
      return NextResponse.json(
        { error: 'Unauthorized: Examiners and Admins only' },
        { status: 403 }
      );
    }

    const { projectId, similarityScore, originalityReportUrl, ipStatus } = await req.json();

    if (!projectId) {
      return NextResponse.json({ error: 'Project ID is required' }, { status: 400 });
    }

    const clampedSimilarity = Math.min(100, Math.max(0, Number(similarityScore) || 0));
    const roundedSimilarity = Number(clampedSimilarity.toFixed(1));

    const validIpStatuses = ['OPEN_SOURCE', 'CONFIDENTIAL', 'PATENT_PENDING', 'SPONSOR_OWNED'];
    const data = {
      similarityScore: roundedSimilarity,
      ...(originalityReportUrl !== undefined ? { originalityReportUrl: originalityReportUrl || null } : {}),
      ...(ipStatus && validIpStatuses.includes(ipStatus) ? { ipStatus } : {}),
    };

    const project = await prisma.project.update({
      where: { id: projectId },
      data,
    });

    return NextResponse.json({
      project,
      message: `Originality (${roundedSimilarity}% similarity) & IP verification saved!`,
    });
  } catch (error) {
    console.error('Originality update error:', error);
    return NextResponse.json({ error: 'Failed to save originality & IP assessment' }, { status: 500 });
  }
}
