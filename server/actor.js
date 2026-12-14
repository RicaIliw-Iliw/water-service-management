// Account selector for the demo: the client says which account type it is using.
const ROLES = ["admin", "resident", "personnel"];
export default function actor(req, res, next) {
  const role = String(req.get("x-role") || "admin").toLowerCase();
  const id = req.get("x-user-id");
  if (!ROLES.includes(role)) return res.status(400).json({ error: "Unknown account type" });
  if (role !== "admin" && !/^[1-9]\d{0,9}$/.test(String(id || ""))) return res.status(400).json({ error: "Select an account first" });
  req.actor = { role, id: role === "admin" ? null : Number(id) };
  next();
}