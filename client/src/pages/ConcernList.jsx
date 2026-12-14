import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { getConcerns, deleteConcern } from "../api.js";
import { TYPES, STATUSES } from "../validate.js";
import SearchBar from "../components/SearchBar.jsx";
import ConcernTable from "../components/ConcernTable.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import { Loading, Empty, ErrorMessage, Flash } from "../components/Feedback.jsx";
import { concernCode } from "../components/ConcernRow.jsx";
import { useActor } from "../actor.jsx";

export default function ConcernList() {
  const location = useLocation();
  const { actor } = useActor(), role = actor.role;
  const title = { admin: "Service Concerns", resident: "My Service Concerns", personnel: "Assigned Tasks" }[role];
  const emptyText = { admin: "No concerns yet. Residents report concerns from their own account.", resident: "You have not reported any concerns yet.", personnel: "No concerns are assigned to you yet." }[role];
  const [filters, setFilters] = useState({ q: "", status: "", type: "" });
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");
  const [tick, setTick] = useState(0);
  const [flash, setFlash] = useState(location.state?.flash || "");
  const [target, setTarget] = useState(null);

  useEffect(() => { window.history.replaceState({}, ""); }, []);
  useEffect(() => {                       // search updates as the user types (debounced)
    let live = true;
    const t = setTimeout(() => {
      setError("");
      getConcerns(filters).then(d => live && setRows(d)).catch(e => live && setError(e.message));
    }, 250);
    return () => { live = false; clearTimeout(t); };
  }, [filters, tick]);

  const remove = async () => {
    try { await deleteConcern(target.id); setRows(rows.filter(r => r.id !== target.id)); setFlash(`${concernCode(target.id)} was deleted.`); }
    catch (e) { setError(e.message); }
    setTarget(null);
  };
  const filtered = filters.q || filters.status || filters.type;
  return (
    <>
      <div className="page-head"><h1>{title}</h1>{role === "resident" && <Link className="btn primary" to="/concerns/new">＋ Report a concern</Link>}</div>
      <Flash text={flash} onClose={() => setFlash("")} />
      <div className="filters">
        <SearchBar value={filters.q} onChange={q => setFilters({ ...filters, q })} />
        <div className="field"><label htmlFor="f-status">Status</label>
          <select id="f-status" value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}>
            <option value="">All statuses</option>{STATUSES.map(s => <option key={s}>{s}</option>)}</select></div>
        <div className="field"><label htmlFor="f-type">Concern type</label>
          <select id="f-type" value={filters.type} onChange={e => setFilters({ ...filters, type: e.target.value })}>
            <option value="">All types</option>{TYPES.map(t => <option key={t}>{t}</option>)}</select></div>
      </div>
      {error ? <ErrorMessage message={error} onRetry={() => setTick(tick + 1)} />
        : rows === null ? <Loading />
        : rows.length === 0 ? <Empty>{filtered ? "No results match your search." : emptyText}</Empty>
        : <ConcernTable rows={rows} onDelete={setTarget} />}
      {target && <ConfirmDialog title="Delete this concern?" onConfirm={remove} onCancel={() => setTarget(null)}
        message={`${concernCode(target.id)} (${target.resident_name}, ${target.concern_type}) and its assignment history will be permanently removed.`} />}
    </>
  );
}
