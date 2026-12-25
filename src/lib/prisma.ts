import { DatabaseSync } from "node:sqlite";
import crypto from "crypto";
import path from "path";

const dbPath = path.join(process.cwd(), "prisma", "dev.db");
const globalForDb = globalThis as unknown as { __sqliteDb?: DatabaseSync };

function getDb(): DatabaseSync {
  if (!globalForDb.__sqliteDb) {
    const db = new DatabaseSync(dbPath);
    db.exec(`
      PRAGMA foreign_keys = ON;
      CREATE TABLE IF NOT EXISTS "User" (
        "id" TEXT NOT NULL PRIMARY KEY,
        "name" TEXT NOT NULL,
        "email" TEXT NOT NULL UNIQUE,
        "passwordHash" TEXT NOT NULL,
        "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS "Invitation" (
        "id" TEXT NOT NULL PRIMARY KEY,
        "slug" TEXT NOT NULL UNIQUE,
        "userId" TEXT NOT NULL,
        "category" TEXT NOT NULL DEFAULT 'wedding',
        "templateId" TEXT NOT NULL DEFAULT 'ivory-royale',
        "title" TEXT NOT NULL,
        "subtitle" TEXT NOT NULL,
        "hostLine" TEXT NOT NULL,
        "eventDate" TEXT NOT NULL,
        "venueName" TEXT NOT NULL,
        "venueAddress" TEXT NOT NULL,
        "mapUrl" TEXT NOT NULL,
        "storyQuote" TEXT NOT NULL,
        "coverImage" TEXT NOT NULL DEFAULT '/assets/couple-hero.jpg',
        "accentColor" TEXT NOT NULL DEFAULT '#B69558',
        "animationStyle" TEXT NOT NULL DEFAULT 'gatefold',
        "particlesEnabled" BOOLEAN NOT NULL DEFAULT 1,
        "eventsJson" TEXT NOT NULL DEFAULT '[]',
        "published" BOOLEAN NOT NULL DEFAULT 1,
        "views" INTEGER NOT NULL DEFAULT 0,
        "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
      );
      CREATE TABLE IF NOT EXISTS "Rsvp" (
        "id" TEXT NOT NULL PRIMARY KEY,
        "invitationId" TEXT NOT NULL,
        "guestName" TEXT NOT NULL,
        "email" TEXT NOT NULL DEFAULT '',
        "attending" TEXT NOT NULL DEFAULT 'yes',
        "guestCount" INTEGER NOT NULL DEFAULT 1,
        "message" TEXT NOT NULL DEFAULT '',
        "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY ("invitationId") REFERENCES "Invitation" ("id") ON DELETE CASCADE ON UPDATE CASCADE
      );
    `);
    globalForDb.__sqliteDb = db;
  }
  return globalForDb.__sqliteDb;
}

function cuid() {
  return "c" + crypto.randomBytes(12).toString("hex");
}

function normalizeInvitation(row: Record<string, unknown> | undefined) {
  if (!row) return null;
  return {
    id: String(row.id),
    slug: String(row.slug),
    userId: String(row.userId),
    category: String(row.category),
    templateId: String(row.templateId),
    title: String(row.title),
    subtitle: String(row.subtitle),
    hostLine: String(row.hostLine),
    eventDate: String(row.eventDate),
    venueName: String(row.venueName),
    venueAddress: String(row.venueAddress),
    mapUrl: String(row.mapUrl),
    storyQuote: String(row.storyQuote),
    coverImage: String(row.coverImage),
    accentColor: String(row.accentColor),
    animationStyle: String(row.animationStyle),
    particlesEnabled: Boolean(row.particlesEnabled),
    eventsJson: String(row.eventsJson),
    published: Boolean(row.published),
    views: Number(row.views || 0),
    createdAt: new Date(String(row.createdAt)),
    updatedAt: new Date(String(row.updatedAt)),
  };
}

function normalizeRsvp(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    invitationId: String(row.invitationId),
    guestName: String(row.guestName),
    email: String(row.email || ""),
    attending: String(row.attending),
    guestCount: Number(row.guestCount || 1),
    message: String(row.message || ""),
    createdAt: new Date(String(row.createdAt)),
  };
}

export const prisma = {
  user: {
    async findUnique({ where }: { where: { id?: string; email?: string }; select?: unknown }) {
      const db = getDb();
      const row = where.id
        ? db.prepare(`SELECT * FROM "User" WHERE id = ?`).get(where.id)
        : db.prepare(`SELECT * FROM "User" WHERE email = ?`).get(where.email || "");
      if (!row) return null;
      return {
        id: String(row.id),
        name: String(row.name),
        email: String(row.email),
        passwordHash: String(row.passwordHash),
        createdAt: new Date(String(row.createdAt)),
      };
    },
    async create({
      data,
    }: {
      data: { id?: string; name: string; email: string; passwordHash?: string | null };
      select?: unknown;
    }) {
      const db = getDb();
      const id = data.id || cuid();
      const now = new Date().toISOString();
      db.prepare(
        `INSERT INTO "User" (id, name, email, passwordHash, createdAt) VALUES (?, ?, ?, ?, ?)`
      ).run(id, data.name, data.email, data.passwordHash ?? "", now);
      return { id, name: data.name, email: data.email, createdAt: new Date(now) };
    },
  },

  invitation: {
    async findMany({
      where,
      include,
    }: {
      where: { userId: string };
      orderBy?: unknown;
      include?: { rsvps?: unknown; _count?: unknown };
    }) {
      const db = getDb();
      const rows = db
        .prepare(`SELECT * FROM "Invitation" WHERE userId = ? ORDER BY updatedAt DESC`)
        .all(where.userId) as Record<string, unknown>[];

      return rows.map((row) => {
        const inv = normalizeInvitation(row)!;
        const rsvps = db
          .prepare(`SELECT * FROM "Rsvp" WHERE invitationId = ? ORDER BY createdAt DESC`)
          .all(inv.id)
          .map((r) => normalizeRsvp(r as Record<string, unknown>));

        return {
          ...inv,
          ...(include?.rsvps ? { rsvps } : {}),
          ...(include?._count ? { _count: { rsvps: rsvps.length } } : {}),
        };
      });
    },

    async findUnique({ where }: { where: { slug?: string; id?: string } }) {
      const db = getDb();
      const row = where.slug
        ? db.prepare(`SELECT * FROM "Invitation" WHERE slug = ?`).get(where.slug)
        : db.prepare(`SELECT * FROM "Invitation" WHERE id = ?`).get(where.id || "");
      return normalizeInvitation(row as Record<string, unknown> | undefined);
    },

    async findFirst({
      where,
      include,
    }: {
      where: { id: string; userId: string };
      include?: { rsvps?: unknown };
    }) {
      const db = getDb();
      const row = db
        .prepare(`SELECT * FROM "Invitation" WHERE id = ? AND userId = ?`)
        .get(where.id, where.userId) as Record<string, unknown> | undefined;
      const inv = normalizeInvitation(row);
      if (!inv) return null;
      if (include?.rsvps) {
        const rsvps = db
          .prepare(`SELECT * FROM "Rsvp" WHERE invitationId = ? ORDER BY createdAt DESC`)
          .all(inv.id)
          .map((r) => normalizeRsvp(r as Record<string, unknown>));
        return { ...inv, rsvps };
      }
      return inv;
    },

    async create({ data }: { data: Record<string, unknown> }) {
      const db = getDb();
      const id = cuid();
      const now = new Date().toISOString();
      db.prepare(
        `INSERT INTO "Invitation" (
          id, slug, userId, category, templateId, title, subtitle, hostLine,
          eventDate, venueName, venueAddress, mapUrl, storyQuote, coverImage,
          accentColor, animationStyle, particlesEnabled, eventsJson, published, views, createdAt, updatedAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`
      ).run(
        id,
        String(data.slug),
        String(data.userId),
        String(data.category || "wedding"),
        String(data.templateId || "ivory-royale"),
        String(data.title),
        String(data.subtitle),
        String(data.hostLine),
        String(data.eventDate),
        String(data.venueName),
        String(data.venueAddress),
        String(data.mapUrl),
        String(data.storyQuote),
        String(data.coverImage || "/assets/couple-hero.jpg"),
        String(data.accentColor || "#B69558"),
        String(data.animationStyle || "gatefold"),
        data.particlesEnabled ? 1 : 0,
        String(data.eventsJson || "[]"),
        data.published === false ? 0 : 1,
        now,
        now
      );
      return (await this.findUnique({ where: { id } }))!;
    },

    async update({
      where,
      data,
    }: {
      where: { id: string };
      data: Record<string, unknown>;
    }) {
      const db = getDb();
      if (
        data.views &&
        typeof data.views === "object" &&
        "increment" in (data.views as Record<string, unknown>)
      ) {
        db.prepare(`UPDATE "Invitation" SET views = views + ? WHERE id = ?`).run(
          Number((data.views as { increment: number }).increment),
          where.id
        );
        return (await this.findUnique({ where: { id: where.id } }))!;
      }

      const now = new Date().toISOString();
      db.prepare(
        `UPDATE "Invitation" SET
          slug = ?, category = ?, templateId = ?, title = ?, subtitle = ?, hostLine = ?,
          eventDate = ?, venueName = ?, venueAddress = ?, mapUrl = ?, storyQuote = ?,
          coverImage = ?, accentColor = ?, animationStyle = ?, particlesEnabled = ?,
          eventsJson = ?, published = ?, updatedAt = ?
        WHERE id = ?`
      ).run(
        String(data.slug),
        String(data.category),
        String(data.templateId),
        String(data.title),
        String(data.subtitle),
        String(data.hostLine),
        String(data.eventDate),
        String(data.venueName),
        String(data.venueAddress),
        String(data.mapUrl),
        String(data.storyQuote),
        String(data.coverImage),
        String(data.accentColor),
        String(data.animationStyle),
        data.particlesEnabled ? 1 : 0,
        String(data.eventsJson),
        data.published ? 1 : 0,
        now,
        where.id
      );
      return (await this.findUnique({ where: { id: where.id } }))!;
    },

    async delete({ where }: { where: { id: string } }) {
      const db = getDb();
      db.prepare(`DELETE FROM "Invitation" WHERE id = ?`).run(where.id);
      return { id: where.id };
    },
  },

  rsvp: {
    async create({
      data,
    }: {
      data: {
        invitationId: string;
        guestName: string;
        email: string;
        attending: string;
        guestCount: number;
        message: string;
      };
    }) {
      const db = getDb();
      const id = cuid();
      const now = new Date().toISOString();
      db.prepare(
        `INSERT INTO "Rsvp" (id, invitationId, guestName, email, attending, guestCount, message, createdAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        id,
        data.invitationId,
        data.guestName,
        data.email,
        data.attending,
        data.guestCount,
        data.message,
        now
      );
      return { ...data, id, createdAt: new Date(now) };
    },
  },
};
