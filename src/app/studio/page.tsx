import React from "react";
import StudioClient from "@/components/StudioClient";

export default async function StudioPage({
  searchParams,
}: {
  searchParams: Promise<{ template?: string }>;
}) {
  const { template } = await searchParams;
  return <StudioClient initialTemplateId={template} />;
}
