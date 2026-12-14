import "dotenv/config";
import pg from "pg";

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl:
    process.env.DATABASE_SSL === "off"
      ? false
      : { rejectUnauthorized: false },
  max: 1,
});
