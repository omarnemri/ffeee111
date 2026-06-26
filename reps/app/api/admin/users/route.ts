import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await getSession(req);
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const search = searchParams.get("search") || "";
    const skip = (page - 1) * limit;

    const where = search ? {
      OR: [
        { username: { contains: search, mode: "insensitive" as const } },
        { email: { contains: search, mode: "insensitive" as const } },
        { displayName: { contains: search, mode: "insensitive" as const } },
      ],
    } : {};

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        select: {
          id: true, email: true, username: true, displayName: true,
          avatar: true, role: true, isActive: true, isVerified: true, createdAt: true,
          _count: { select: { videos: true, subscribers: true } },
        },
      }),
      prisma.user.count({ where }),
    ]);

    return NextResponse.json({ users, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getSession(req);
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const { userId, action, role } = body;

    if (action === "toggle_active") {
      const user = await prisma.user.findUnique({ where: { id: userId }, select: { isActive: true } });
      if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
      await prisma.user.update({ where: { id: userId }, data: { isActive: !user.isActive } });
    } else if (action === "set_role" && role) {
      await prisma.user.update({ where: { id: userId }, data: { role } });
    } else if (action === "verify") {
      await prisma.user.update({ where: { id: userId }, data: { isVerified: true } });
    }

    return NextResponse.json({ message: "User updated" });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
