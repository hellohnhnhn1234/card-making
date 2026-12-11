import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getPresetById, slugifyTitle } from "@/lib/templates";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const invitations = await prisma.invitation.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
    include: {
      _count: { select: { rsvps: true } },
    },
  });

  return NextResponse.json({ invitations });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Please sign in to save your invitation." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const preset = getPresetById(body.templateId);
    const title = String(body.title || preset.defaults.title).trim();

    let baseSlug = slugifyTitle(String(body.slug || title));
    let candidateSlug = baseSlug;
    let suffix = 1;

    while (await prisma.invitation.findUnique({ where: { slug: candidateSlug } })) {
      candidateSlug = `${baseSlug}-${suffix++}`;
    }

    const eventsJson = Array.isArray(body.events)
      ? JSON.stringify(body.events)
      : JSON.stringify(preset.defaults.events);

    const invitation = await prisma.invitation.create({
      data: {
        slug: candidateSlug,
        userId: user.id,
        category: String(body.category || preset.defaults.category),
        templateId: String(body.templateId || preset.id),
        title,
        subtitle: String(body.subtitle || preset.defaults.subtitle),
        hostLine: String(body.hostLine || preset.defaults.hostLine),
        eventDate: String(body.eventDate || preset.defaults.eventDate),
        venueName: String(body.venueName || preset.defaults.venueName),
        venueAddress: String(body.venueAddress || preset.defaults.venueAddress),
        mapUrl: String(body.mapUrl || preset.defaults.mapUrl),
        storyQuote: String(body.storyQuote || preset.defaults.storyQuote),
        coverImage: String(body.coverImage || preset.defaults.coverImage),
        accentColor: String(body.accentColor || preset.defaults.accentColor),
        animationStyle: String(body.animationStyle || preset.defaults.animationStyle),
        particlesEnabled:
          typeof body.particlesEnabled === "boolean"
            ? body.particlesEnabled
            : preset.defaults.particlesEnabled,
        eventsJson,
        published: typeof body.published === "boolean" ? body.published : true,
      },
    });

    return NextResponse.json({ invitation }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create invitation." }, { status: 500 });
  }
}
