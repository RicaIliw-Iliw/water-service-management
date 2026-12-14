import { Router } from "express";
import { pool } from "../config/db.js";
import wrap from "../wrap.js";
import { validateConcern, TYPES, STATUSES } from "../validate.js";
const r = Router();

const SELECT = `SELECT c.id, c.resident_id, rs.full_name AS resident_name, c.concern_type, c.description, c.location,
    c.priority, c.status, c.date_reported::text AS date_reported, c.created_at, c.updated_at,
    a.personnel_id, p.full_name AS personnel_name
  FROM service_concerns c
  JOIN residents rs ON rs.id = c.resident_id
  LEFT JOIN LATERAL (SELECT personnel_id FROM assignments
                     WHERE concern_id = c.id AND assignment_status <> 'Reassigned'
                     ORDER BY id DESC LIMIT 1) a ON TRUE
  LEFT JOIN personnel p ON p.id = a.personnel_id`;
const isId = v => /^[1-9]\d{0,9}$/.test(String(v)); // SR6
const ASG = { Assigned: "Assigned", "In Progress": "In Progress", Resolved: "Completed" };
const BAD = errors => ({ error: "Please fix the highlighted fields", errors });
const FORBID = { error: "Your account type is not allowed to do this" };
const clean = b => ({
  resident_id: Number(b.resident_id), concern_type: b.concern_type, description: String(b.description).trim(),
  location: String(b.location ?? "").trim() || null, priority: b.priority || null, status: b.status,
  date_reported: b.date_reported, personnel_id: b.personnel_id ? Number(b.personnel_id) : null,
});

// Keeps assignment history: a changed personnel member gets a NEW assignment row, the old one becomes 'Reassigned'.
async function syncAssignment(db, id, pid, status) {
  const { rows: [cur] } = await db.query(
    "SELECT id, personnel_id FROM assignments WHERE concern_id = $1 AND assignment_status <> 'Reassigned' ORDER BY id DESC LIMIT 1", [id]);
  if (cur && cur.personnel_id === pid) {
    await db.query("UPDATE assignments SET assignment_status = $1 WHERE id = $2", [ASG[status], cur.id]);
    return;
  }
  if (cur) await db.query("UPDATE assignments SET assignment_status = 'Reassigned' WHERE id = $1", [cur.id]);
  if (pid) await db.query(
    "INSERT INTO assignments (concern_id, personnel_id, assigned_date, assignment_status) VALUES ($1, $2, NOW(), $3)", [id, pid, ASG[status]]);
}
async function tx(fn) {
  const c = await pool.connect();
  try { await c.query("BEGIN"); const out = await fn(c); await c.query("COMMIT"); return out; }
  catch (e) { await c.query("ROLLBACK"); throw e; } finally { c.release(); }
}
const fkError = (e, res) => e.code === "23503" &&
  res.status(400).json(BAD(["The selected resident or personnel does not exist"]));

// Personnel may only move THEIR assigned concern to In Progress / Resolved, and record a service action.
async function personnelUpdate(req, res) {
  const id = Number(req.params.id), { status } = req.body ?? {}, action = String(req.body?.action ?? "").trim();
  const errors = [];
  if (!["In Progress", "Resolved"].includes(status)) errors.push("Status must be In Progress or Resolved");
  if (action.length > 1000) errors.push("Service action must be 1000 characters or fewer");
  if (errors.length) return res.status(400).json(BAD(errors));
  const { rows: [c] } = await pool.query(`${SELECT} WHERE c.id = $1`, [id]);
  if (!c || c.personnel_id !== req.actor.id) return res.status(404).json({ error: "Concern not found" });
  if (c.status === "Resolved") return res.status(409).json({ error: "This concern is already resolved" });
  const { rows: [n] } = await pool.query("SELECT COUNT(*)::int AS n FROM service_actions WHERE concern_id = $1", [id]);
  if (status === "Resolved" && !n.n && !action) return res.status(400).json(BAD(["Record a service action before marking as Resolved"]));
  await tx(async db => {
    if (action) await db.query("INSERT INTO service_actions (concern_id, personnel_id, action_description, action_date) VALUES ($1, $2, $3, NOW())", [id, req.actor.id, action]);
    await db.query("UPDATE service_concerns SET status = $1, updated_at = NOW() WHERE id = $2", [status, id]);
    await syncAssignment(db, id, c.personnel_id, status);
  });
  const { rows } = await pool.query(`${SELECT} WHERE c.id = $1`, [id]);
  res.json(rows[0]);
}

// GET /api/concerns?q=&status=&type=   (newest first; residents see only their own, personnel only their assigned)
r.get("/", wrap(async (req, res) => {
  const where = [], v = [];
  const q = String(req.query.q ?? "").trim().slice(0, 100);
  if (q) { v.push(`%${q}%`); const n = "$" + v.length;
    where.push(`(rs.full_name ILIKE ${n} OR c.concern_type ILIKE ${n} OR c.description ILIKE ${n} OR c.location ILIKE ${n})`); }
  if (STATUSES.includes(req.query.status)) { v.push(req.query.status); where.push(`c.status = $${v.length}`); }
  if (TYPES.includes(req.query.type)) { v.push(req.query.type); where.push(`c.concern_type = $${v.length}`); }
  if (req.actor.role === "resident") { v.push(req.actor.id); where.push(`c.resident_id = $${v.length}`); }
  if (req.actor.role === "personnel") { v.push(req.actor.id); where.push(`a.personnel_id = $${v.length}`); }
  const { rows } = await pool.query(
    `${SELECT} ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY c.date_reported DESC, c.id DESC`, v);
  res.json(rows);
}));

r.get("/:id", wrap(async (req, res) => {
  if (!isId(req.params.id)) return res.status(404).json({ error: "Concern not found" });
  const { rows } = await pool.query(`${SELECT} WHERE c.id = $1`, [req.params.id]);
  if (!rows.length) return res.status(404).json({ error: "Concern not found" });
  const c = rows[0], who = req.actor;
  const allowed = who.role === "admin" || (who.role === "resident" && c.resident_id === who.id) || (who.role === "personnel" && c.personnel_id === who.id);
  if (!allowed) return res.status(404).json({ error: "Concern not found" });
  const { rows: actions } = await pool.query("SELECT id, personnel_id, action_description, action_date::text AS action_date FROM service_actions WHERE concern_id = $1 ORDER BY id", [c.id]);
  res.json({ ...c, actions });
}));

r.post("/", wrap(async (req, res) => {
  if (req.actor.role !== "resident") return res.status(403).json(FORBID);   // only residents add concerns
  const body = { concern_type: req.body?.concern_type, description: req.body?.description, location: req.body?.location, resident_id: req.actor.id,
    status: "Pending", priority: "", personnel_id: "", date_reported: new Date().toISOString().slice(0, 10) };
  const errors = validateConcern(body);
  if (errors.length) return res.status(400).json(BAD(errors));
  const b = clean(body);
  try {
    const id = await tx(async db => {
      const { rows } = await db.query(
        `INSERT INTO service_concerns (resident_id, concern_type, description, location, priority, status, date_reported)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
        [b.resident_id, b.concern_type, b.description, b.location, b.priority, b.status, b.date_reported]);
      await syncAssignment(db, rows[0].id, b.personnel_id, b.status);
      return rows[0].id;
    });
    const { rows } = await pool.query(`${SELECT} WHERE c.id = $1`, [id]);
    res.status(201).json(rows[0]);
  } catch (e) { if (!fkError(e, res)) throw e; }
}));

r.put("/:id", wrap(async (req, res) => {
  if (!isId(req.params.id)) return res.status(404).json({ error: "Concern not found" });
  if (req.actor.role === "resident") return res.status(403).json(FORBID);
  if (req.actor.role === "personnel") return personnelUpdate(req, res);
  const errors = validateConcern(req.body);
  if (errors.length) return res.status(400).json(BAD(errors));
  const b = clean(req.body), id = Number(req.params.id);
  try {
    const found = await tx(async db => {
      const result = await db.query(
        `UPDATE service_concerns SET resident_id = $1, concern_type = $2, description = $3, location = $4,
           priority = $5, status = $6, date_reported = $7, updated_at = NOW()
         WHERE id = $8`,
        [b.resident_id, b.concern_type, b.description, b.location, b.priority, b.status, b.date_reported, id]);
      if (result.rowCount === 0) return false;
      await syncAssignment(db, id, b.personnel_id, b.status);
      return true;
    });
    if (!found) return res.status(404).json({ error: "Concern not found" });
    const { rows } = await pool.query(`${SELECT} WHERE c.id = $1`, [id]);
    res.json(rows[0]);
  } catch (e) { if (!fkError(e, res)) throw e; }
}));

r.delete("/:id", wrap(async (req, res) => {
  if (req.actor.role !== "admin") return res.status(403).json(FORBID);
  if (!isId(req.params.id)) return res.status(404).json({ error: "Concern not found" });
  const result = await pool.query("DELETE FROM service_concerns WHERE id = $1", [req.params.id]); // children cascade
  if (result.rowCount === 0) return res.status(404).json({ error: "Concern not found" });
  res.status(204).end();
}));
export default r;