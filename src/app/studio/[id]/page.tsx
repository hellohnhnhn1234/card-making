import React from "react";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import StudioClient from "@/components/StudioClient";
import type { InvitationData, ItineraryEvent } from "@/lib/templates";

export default async function EditStudioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/auth?next=/dashboard");

  const { id } = await params;
  const inv = await prisma.invitation.findFirst({
    where: { id, userId: user.id },
  });

  if (!inv) notFound();

  let events: ItineraryEvent[] = [];
  try {
    events = JSON.parse(inv.eventsJson);
  } catch {
    events = [];
  }

  const existing: InvitationData = {
    id: inv.id,
    slug: inv.slug,
    category: inv.category as InvitationData["category"],
    templateId: inv.templateId as InvitationData["templateId"],
    title: inv.title,
    subtitle: inv.subtitle,
    hostLine: inv.hostLine,
    eventDate: inv.eventDate,
    venueName: inv.venueName,
    venueAddress: inv.venueAddress,
    mapUrl: inv.mapUrl,
    storyQuote: inv.storyQuote,
    coverImage: inv.coverImage,
    accentColor: inv.accentColor,
    animationStyle: inv.animationStyle as InvitationData["animationStyle"],
    particlesEnabled: inv.particlesEnabled,
    events,
    published: inv.published,
  };

  return <StudioClient existingInvitation={existing} />;
}
