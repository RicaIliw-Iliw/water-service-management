import { Router } from "express";
import { pool } from "../config/db.js";

import wrap from "../wrap.js";
const r = Router();
// Read-only lookup tables used by the form dropdowns
r.get("/residents", wrap(async (req, res) => {
  const { rows } = await pool.query("SELECT id, full_name FROM residents ORDER BY full_name");
  res.json(rows);
}));
r.get("/personnel", wrap(async (req, res) => {
  const { rows } = await pool.query("SELECT id, full_name, position FROM personnel ORDER BY full_name");
  res.json(rows);
}));

export default r;
