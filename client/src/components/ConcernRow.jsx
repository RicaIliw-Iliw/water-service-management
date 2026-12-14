import { Link } from "react-router-dom";
import StatusBadge from "./StatusBadge.jsx";
import { useActor } from "../actor.jsx";
export const concernCode = id => "SC-" + String(id).padStart(3, "0");
export default function ConcernRow({ c, onDelete }) {
  const { actor } = useActor();
  const canEdit = actor.role === "admin" || (actor.role === "personnel" && c.status !== "Resolved");
  return (
    <tr>
      <td data-label="ID">{concernCode(c.id)}</td>
      <td data-label="Resident">{c.resident_name}</td>
      <td data-label="Type">{c.concern_type}</td>
      <td data-label="Priority">{c.priority || <span className="muted">—</span>}</td>
      <td data-label="Status"><StatusBadge value={c.status} /></td>
      <td data-label="Date Reported">{c.date_reported}</td>
      <td data-label="Actions" className="actions">
        <Link className="btn" to={`/concerns/${c.id}`} aria-label={`View ${concernCode(c.id)}`}>View</Link>
        {canEdit && <Link className="btn" to={`/concerns/${c.id}/edit`} aria-label={`Edit ${concernCode(c.id)}`}>{actor.role === "personnel" ? "Update" : "Edit"}</Link>}
        {actor.role === "admin" && <button className="btn danger" onClick={() => onDelete(c)} aria-label={`Delete ${concernCode(c.id)}`}>Delete</button>}
      </td>
    </tr>
  );
}