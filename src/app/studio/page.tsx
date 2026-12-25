import React from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import StudioClient from "@/components/StudioClient";

export default async function StudioPage({
  searchParams,
}: {
  searchParams: Promise<{ template?: string }>;
}) {
  const { template } = await searchParams;
  const user = await getCurrentUser();
  if (!user) {
    const nextPath = template
      ? `/studio?template=${encodeURIComponent(template)}`
      : "/studio";
    redirect(`/auth?next=${encodeURIComponent(nextPath)}`);
  }

  return <StudioClient initialTemplateId={template} />;
}
