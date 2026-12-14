import { useState } from "react";
import { Link } from "react-router-dom";
import { validateStatusUpdate } from "../validate.js";
import { Field } from "./ConcernForm.jsx";
import StatusBadge from "./StatusBadge.jsx";

// Personnel update the progress of a concern assigned to them.
export default function ConcernStatusForm({ concern, onSubmit, saving, serverErrors = [] }) {
  const [v, setV] = useState({ status: "In Progress", action: "" });
  const [errors, setErrors] = useState({});
  const hasAction = (concern.actions || []).length > 0;
  const set = k => e => setV({ ...v, [k]: e.target.value });
  const a11y = k => ({ id: k, "aria-invalid": !!errors[k], "aria-describedby": errors[k] ? k + "-err" : undefined });
  const submit = e => {
    e.preventDefault();
    const found = validateStatusUpdate(v, hasAction);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) return document.getElementById(first)?.focus();
    onSubmit(v);
  };
  return (
    <form className="card form" onSubmit={submit} noValidate>
      {serverErrors.length > 0 && <div className="error-box" role="alert"><ul>{serverErrors.map(m => <li key={m}>{m}</li>)}</ul></div>}
      <p><strong>{concern.concern_type}</strong> · {concern.resident_name} · currently <StatusBadge value={concern.status} /></p>
      <p>{concern.description}</p>
      <Field id="status" label="New status" required error={errors.status}>
        <select {...a11y("status")} value={v.status} onChange={set("status")}><option>In Progress</option><option>Resolved</option></select>
      </Field>
      <Field id="action" label="Service action taken" error={errors.action}>
        <textarea {...a11y("action")} rows="4" maxLength="1000" value={v.action} onChange={set("action")} />
      </Field>
      <p className="hint">A concern can only be marked Resolved after a service action is recorded.</p>
      <div className="row"><button className="btn primary" disabled={saving}>{saving ? "Saving…" : "Save update"}</button><Link className="btn" to="/">Cancel</Link></div>
    </form>
  );
}