import { DatabaseSync } from "node:sqlite";
import path from "node:path";

const dbPath = path.join(process.cwd(), "prisma", "dev.db");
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

console.log("SQLite database initialized at:", dbPath);
