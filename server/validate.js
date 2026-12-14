export const TYPES = ["Low Pressure", "Billing", "Damaged Pipes", "Water Interruption", "Water Quality", "Other"];
export const STATUSES = ["Pending", "Assigned", "In Progress", "Resolved"];
export const PRIORITIES = ["Low", "Medium", "High"];
const isId = v => /^[1-9]\d{0,9}$/.test(String(v ?? ""));
const isRealDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s;

// Server-side validation (SR3). Mirrors client/src/validate.js. Returns a list of messages.
export function validateConcern(b = {}) {
  const e = [];
  if (!isId(b.resident_id)) e.push("Resident is required");
  if (!TYPES.includes(b.concern_type)) e.push("Concern type must be one of: " + TYPES.join(", "));
  const d = String(b.description ?? "").trim();
  if (!d) e.push("Description is required");
  else if (d.length < 5 || d.length > 1000) e.push("Description must be 5-1000 characters");
  if (String(b.location ?? "").length > 255) e.push("Location must be 255 characters or fewer");
  if (b.priority && !PRIORITIES.includes(b.priority)) e.push("Priority must be Low, Medium or High");
  if (!STATUSES.includes(b.status)) e.push("Status must be one of: " + STATUSES.join(", "));
  if (!isRealDate(String(b.date_reported ?? ""))) e.push("Date reported must be a valid date (YYYY-MM-DD)");
  else if (b.date_reported > new Date().toISOString().slice(0, 10)) e.push("Date reported cannot be in the future");
  if (b.personnel_id && !isId(b.personnel_id)) e.push("Personnel must be a valid selection");
  if (b.status === "Pending" && b.personnel_id) e.push("A Pending concern cannot have assigned personnel");
  if (STATUSES.includes(b.status) && b.status !== "Pending" && !b.personnel_id) e.push("Assign a personnel member for this status");
  return e;
}
