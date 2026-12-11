import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const invitation = await prisma.invitation.findUnique({ where: { slug } });
  if (!invitation || !invitation.published) {
    return NextResponse.json({ error: "Invitation not found" }, { status: 404 });
  }

  try {
    const body = await req.json();
    const guestName = String(body.guestName || "").trim();
    const email = String(body.email || "").trim();
    const attending = ["yes", "no", "maybe"].includes(body.attending)
      ? body.attending
      : "yes";
    const guestCount = Math.min(20, Math.max(1, Number(body.guestCount) || 1));
    const message = String(body.message || "").trim().slice(0, 500);

    if (!guestName) {
      return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
    }

    const rsvp = await prisma.rsvp.create({
      data: {
        invitationId: invitation.id,
        guestName,
        email,
        attending,
        guestCount,
        message,
      },
    });

    return NextResponse.json({ rsvp }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to submit RSVP." }, { status: 500 });
  }
}
