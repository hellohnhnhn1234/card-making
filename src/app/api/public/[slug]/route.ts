import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const invitation = await prisma.invitation.findUnique({
    where: { slug },
  });

  if (!invitation || !invitation.published) {
    return NextResponse.json({ error: "Invitation not found" }, { status: 404 });
  }

  await prisma.invitation.update({
    where: { id: invitation.id },
    data: { views: { increment: 1 } },
  });

  return NextResponse.json({ invitation });
}
