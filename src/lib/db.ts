import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";

/** Creates the PostgreSQL adapter; the PrismaClient singleton waits for the reviewed schema. */
export function createDatabaseAdapter(): PrismaPg {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("DATABASE_URL is required to connect to Supabase PostgreSQL.");
  }

  return new PrismaPg({ connectionString });
}
