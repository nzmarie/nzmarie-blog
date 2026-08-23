import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL ?? "";

const globalForDb = globalThis as unknown as {
  postgresClient: postgres.Sql | undefined;
};

function createClient(): postgres.Sql {
  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured");
  }
  return postgres(connectionString, {
    max: 10,
    idle_timeout: 20,
    connect_timeout: 15,
    prepare: false,
  });
}

const client = globalForDb.postgresClient ?? createClient();

if (process.env.NODE_ENV !== "production") {
  globalForDb.postgresClient = client;
}

export const db = drizzle(client, { schema });

export { schema };
