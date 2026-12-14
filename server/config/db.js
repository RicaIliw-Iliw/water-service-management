import "dotenv/config";
import pg from "pg";

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === "off" ? false : { rejectUnauthorized: false }, // Supabase requires an encrypted connection
  max: 3, // keep it small on serverless
});

pool.query("SELECT NOW()")
  .then(() => console.log("Supabase database connected successfully!"))
  .catch((error) => console.error("Database connection failed:", error.message)); 
