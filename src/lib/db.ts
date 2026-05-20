import { PrismaClient } from "@/generated/prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createClient() {
  const url = process.env.DATABASE_URL || "file:./prisma/dev.db";

  // Turso / libSQL in production (URL begins with libsql:// or https://).
  if (url.startsWith("libsql:") || url.startsWith("https:") || url.startsWith("http:")) {
    const adapter = new PrismaLibSql({
      url,
      authToken: process.env.TURSO_AUTH_TOKEN,
    });
    return new PrismaClient({ adapter });
  }

  // Local development with a SQLite file.
  const filename = url.replace(/^file:/, "");
  const adapter = new PrismaBetterSqlite3({ url: `file:${filename}` });
  return new PrismaClient({ adapter });
}

export const db = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
