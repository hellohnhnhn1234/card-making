import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { slugifyTitle } from "@/lib/templates";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const invitation = await prisma.invitation.findFirst({
    where: { id, userId: user.id },
    include: { rsvps: { orderBy: { createdAt: "desc" } } },
  });

  if (!invitation) {
    return NextResponse.json({ error: "Invitation not found" }, { status: 404 });
  }

  return NextResponse.json({ invitation });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const existing = await prisma.invitation.findFirst({ where: { id, userId: user.id } });
  if (!existing) {
    return NextResponse.json({ error: "Invitation not found" }, { status: 404 });
  }

  try {
    const body = await req.json();
    let nextSlug = existing.slug;
    if (body.slug && slugifyTitle(body.slug) !== existing.slug) {
      const desired = slugifyTitle(body.slug);
      const conflict = await prisma.invitation.findUnique({ where: { slug: desired } });
      if (conflict && conflict.id !== existing.id) {
        return NextResponse.json({ error: "That custom URL slug is already taken." }, { status: 409 });
      }
      nextSlug = desired;
    }

    const updated = await prisma.invitation.update({
      where: { id: existing.id },
      data: {
        slug: nextSlug,
        category: body.category ?? existing.category,
        templateId: body.templateId ?? existing.templateId,
        title: body.title ?? existing.title,
        subtitle: body.subtitle ?? existing.subtitle,
        hostLine: body.hostLine ?? existing.hostLine,
        eventDate: body.eventDate ?? existing.eventDate,
        venueName: body.venueName ?? existing.venueName,
        venueAddress: body.venueAddress ?? existing.venueAddress,
        mapUrl: body.mapUrl ?? existing.mapUrl,
        storyQuote: body.storyQuote ?? existing.storyQuote,
        coverImage: body.coverImage ?? existing.coverImage,
        accentColor: body.accentColor ?? existing.accentColor,
        animationStyle: body.animationStyle ?? existing.animationStyle,
        particlesEnabled:
          typeof body.particlesEnabled === "boolean"
            ? body.particlesEnabled
            : existing.particlesEnabled,
        eventsJson: Array.isArray(body.events)
          ? JSON.stringify(body.events)
          : existing.eventsJson,
        published: typeof body.published === "boolean" ? body.published : existing.published,
      },
    });

    return NextResponse.json({ invitation: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update invitation." }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const existing = await prisma.invitation.findFirst({ where: { id, userId: user.id } });
  if (!existing) {
    return NextResponse.json({ error: "Invitation not found" }, { status: 404 });
  }

  await prisma.invitation.delete({ where: { id: existing.id } });
  return NextResponse.json({ ok: true });
}
