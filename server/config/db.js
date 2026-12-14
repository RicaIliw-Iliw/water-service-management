import "dotenv/config";
import pg from "pg";
import { attachDatabasePool } from "@vercel/functions";

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl:
    process.env.DATABASE_SSL === "off"
      ? false
      : { rejectUnauthorized: false },
  max: 1,
});

if (process.env.VERCEL) {
  attachDatabasePool(pool);
}