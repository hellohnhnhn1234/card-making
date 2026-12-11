import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import InvitationRenderer from "@/components/InvitationRenderer";
import type { InvitationData, ItineraryEvent } from "@/lib/templates";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const inv = await prisma.invitation.findUnique({ where: { slug } });
  if (!inv || !inv.published) {
    return { title: "Invitation Not Found" };
  }
  return {
    title: `${inv.title} — ${inv.subtitle}`,
    description: inv.storyQuote,
    openGraph: {
      title: `${inv.title} — ${inv.subtitle}`,
      description: `${inv.venueName} · ${inv.storyQuote}`,
      images: inv.coverImage ? [inv.coverImage] : [],
    },
  };
}

export default async function PublicInvitePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const inv = await prisma.invitation.findUnique({ where: { slug } });

  if (!inv || !inv.published) {
    notFound();
  }

  // Increment view counter
  await prisma.invitation.update({
    where: { id: inv.id },
    data: { views: { increment: 1 } },
  });

  let events: ItineraryEvent[] = [];
  try {
    events = JSON.parse(inv.eventsJson);
  } catch {
    events = [];
  }

  const data: InvitationData = {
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

  return <InvitationRenderer data={data} previewMode={false} />;
}
