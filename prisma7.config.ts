import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  // The model schema is intentionally deferred to Milestone 1 for review.
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Migrations use Supabase's direct URL rather than the runtime pooler.
    url: env("DIRECT_URL"),
  },
});
