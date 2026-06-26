import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await getSession(req);
    if (!session || (session.role !== "ADMIN" && session.role !== "MODERATOR")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const [
      totalUsers, totalVideos, totalViews, publishedVideos,
      pendingModeration, rejectedVideos, totalComments, recentUsers,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.video.count(),
      prisma.video.aggregate({ _sum: { views: true } }),
      prisma.video.count({ where: { status: "PUBLISHED" } }),
      prisma.moderationReport.count({ where: { status: { in: ["PENDING", "NEEDS_REVIEW"] } } }),
      prisma.video.count({ where: { status: "REJECTED" } }),
      prisma.comment.count(),
      prisma.user.count({ where: { createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } } }),
    ]);

    return NextResponse.json({
      totalUsers,
      totalVideos,
      totalViews: totalViews._sum.views || 0,
      publishedVideos,
      pendingModeration,
      rejectedVideos,
      totalComments,
      recentUsers,
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
