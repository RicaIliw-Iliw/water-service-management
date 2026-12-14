export const TYPES = ["Low Pressure", "Billing", "Damaged Pipes", "Water Interruption", "Water Quality", "Other"];
export const STATUSES = ["Pending", "Assigned", "In Progress", "Resolved"];
export const PRIORITIES = ["Low", "Medium", "High"];
export const today = () => new Date().toISOString().slice(0, 10);

// Browser-side validation. The API repeats these rules (server/validate.js). Returns { field: message }.
export function validateConcern(v) {
  const e = {};
  if (!/^[1-9]\d*$/.test(String(v.resident_id || ""))) e.resident_id = "Select a resident";
  if (!TYPES.includes(v.concern_type)) e.concern_type = "Select a concern type";
  const d = (v.description || "").trim();
  if (!d) e.description = "Description is required";
  else if (d.length < 5 || d.length > 1000) e.description = "Description must be 5–1000 characters";
  if ((v.location || "").length > 255) e.location = "Location must be 255 characters or fewer";
  if (v.priority && !PRIORITIES.includes(v.priority)) e.priority = "Invalid priority";
  if (!STATUSES.includes(v.status)) e.status = "Select a status";
  if (!v.date_reported || Number.isNaN(Date.parse(v.date_reported))) e.date_reported = "Enter a valid date";
  else if (v.date_reported > today()) e.date_reported = "Date reported cannot be in the future";
  if (v.status === "Pending" && v.personnel_id) e.personnel_id = "A Pending concern cannot have assigned personnel";
  else if (STATUSES.includes(v.status) && v.status !== "Pending" && !v.personnel_id) e.personnel_id = "Assign a personnel member for this status";
  return e;
}
// Resident reporting a concern: only these three fields come from the form.
export function validateResidentConcern(v) {
  const e = {};
  if (!TYPES.includes(v.concern_type)) e.concern_type = "Select a concern type";
  const d = (v.description || "").trim();
  if (!d) e.description = "Description is required";
  else if (d.length < 5 || d.length > 1000) e.description = "Description must be 5–1000 characters";
  if ((v.location || "").length > 255) e.location = "Location must be 255 characters or fewer";
  return e;
}
// Personnel updating progress.
export function validateStatusUpdate(v, hasAction) {
  const e = {};
  if (!["In Progress", "Resolved"].includes(v.status)) e.status = "Choose In Progress or Resolved";
  if ((v.action || "").length > 1000) e.action = "Keep the service action under 1000 characters";
  if (v.status === "Resolved" && !hasAction && !(v.action || "").trim()) e.action = "Record a service action before marking as Resolved";
  return e;
}