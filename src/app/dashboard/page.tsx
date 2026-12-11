import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import Navbar from "@/components/Navbar";
import DashboardClient, { type DashboardInvitation } from "@/components/DashboardClient";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth?next=/dashboard");
  }

  const rows = await prisma.invitation.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
    include: {
      rsvps: { orderBy: { createdAt: "desc" } },
    },
  });

  const invitations: DashboardInvitation[] = rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle,
    category: row.category,
    templateId: row.templateId,
    eventDate: row.eventDate,
    venueName: row.venueName,
    views: row.views,
    rsvps: (row.rsvps ?? []).map((r) => ({
      id: r.id,
      guestName: r.guestName,
      email: r.email,
      attending: r.attending,
      guestCount: r.guestCount,
      message: r.message,
      createdAt: r.createdAt.toISOString(),
    })),
  }));

  return (
    <div className="min-h-screen bg-[#FAF7F0]">
      <Navbar />
      <DashboardClient userName={user.name} initialInvitations={invitations} />
    </div>
  );
}
