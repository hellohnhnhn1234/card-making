import { prisma } from "./prisma";
import { createClient } from "./supabase/server";
import { hasSupabaseEnv } from "./supabase/env";

export async function syncUserRecord({
  id,
  email,
  name,
}: {
  id: string;
  email: string;
  name?: string;
}) {
  const normalizedEmail = email.trim().toLowerCase();
  const displayName = name?.trim() || normalizedEmail.split("@")[0];

  const existingById = await prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, email: true, createdAt: true },
  });
  if (existingById) {
    return existingById;
  }

  // Fallback for legacy users created before Supabase Auth migration
  const existingByEmail = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    select: { id: true, name: true, email: true, createdAt: true },
  });
  if (existingByEmail) {
    return existingByEmail;
  }

  return prisma.user.create({
    data: {
      id,
      email: normalizedEmail,
      name: displayName,
    },
    select: { id: true, name: true, email: true, createdAt: true },
  });
}

export async function getCurrentUser() {
  if (!hasSupabaseEnv()) {
    return null;
  }

  const supabase = await createClient();
  const {
    data: { user: authUser },
    error,
  } = await supabase.auth.getUser();

  if (error || !authUser || !authUser.email) {
    return null;
  }

  const displayName =
    (typeof authUser.user_metadata?.full_name === "string" &&
      authUser.user_metadata.full_name.trim()) ||
    (typeof authUser.user_metadata?.name === "string" &&
      authUser.user_metadata.name.trim()) ||
    authUser.email.split("@")[0];

  return syncUserRecord({
    id: authUser.id,
    email: authUser.email,
    name: displayName,
  });
}
