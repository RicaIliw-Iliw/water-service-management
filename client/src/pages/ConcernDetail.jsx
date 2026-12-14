import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { getConcern, deleteConcern } from "../api.js";
import { useActor } from "../actor.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import { Loading, ErrorMessage, NotFound } from "../components/Feedback.jsx";
import { concernCode } from "../components/ConcernRow.jsx";

export default function ConcernDetail() {
  const { id } = useParams(), navigate = useNavigate(), { actor } = useActor();
  const [c, setC] = useState(null), [error, setError] = useState(""), [missing, setMissing] = useState(false), [confirm, setConfirm] = useState(false);
  useEffect(() => {
    getConcern(id).then(setC).catch(e => e.status === 404 ? setMissing(true) : setError(e.message));
  }, [id]);
  const remove = async () => {
    try { await deleteConcern(id); navigate("/", { state: { flash: `${concernCode(id)} was deleted.` } }); }
    catch (e) { setError(e.message); setConfirm(false); }
  };
  if (missing) return <NotFound text="Sorry, that concern was not found." />;
  if (error) return <ErrorMessage message={error} />;
  if (!c) return <Loading />;
  const canEdit = actor.role === "admin" || (actor.role === "personnel" && c.status !== "Resolved");
  const rows = [["Concern ID", concernCode(c.id)], ["Resident", c.resident_name], ["Concern type", c.concern_type], ["Description", c.description],
    ["Location", c.location || "—"], ["Date reported", c.date_reported], ["Priority", c.priority || "—"]];
  return (
    <>
      <div className="page-head"><h1>Service Concern Detail</h1></div>
      <dl className="card receipt">
        {rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        <div><dt>Status</dt><dd><StatusBadge value={c.status} /></dd></div>
        <div className="sep"><dt>Assigned personnel</dt><dd>{c.personnel_name || "Not yet assigned"}</dd></div>
        <div><dt>Service actions</dt><dd>{c.actions?.length
          ? <ul className="plain">{c.actions.map(a => <li key={a.id}>{a.action_date.slice(0, 10)} – {a.action_description}</li>)}</ul> : "None recorded"}</dd></div>
        <div><dt>Last updated</dt><dd>{new Date(c.updated_at).toLocaleString()}</dd></div>
      </dl>
      <div className="row"><Link className="btn" to="/">← Back to list</Link>
        {canEdit && <Link className="btn primary" to={`/concerns/${c.id}/edit`}>{actor.role === "personnel" ? "Update status" : "Edit"}</Link>}
        {actor.role === "admin" && <button className="btn danger" onClick={() => setConfirm(true)}>Delete</button>}</div>
      {confirm && <ConfirmDialog title="Delete this concern?" message={`${concernCode(c.id)} and its assignment history will be permanently removed.`} onConfirm={remove} onCancel={() => setConfirm(false)} />}
    </>
  );
}