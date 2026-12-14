import { useState } from "react";
import { Link } from "react-router-dom";
import { TYPES, validateResidentConcern } from "../validate.js";
import { Field } from "./ConcernForm.jsx";

// Residents report a concern with three fields. Status starts as Pending and the priority stays blank until an Admin sets it.
export default function ResidentConcernForm({ onSubmit, saving, serverErrors = [] }) {
  const [v, setV] = useState({ concern_type: "", description: "", location: "" });
  const [errors, setErrors] = useState({});
  const set = k => e => setV({ ...v, [k]: e.target.value });
  const a11y = k => ({ id: k, "aria-invalid": !!errors[k], "aria-describedby": errors[k] ? k + "-err" : undefined });
  const submit = e => {
    e.preventDefault();
    const found = validateResidentConcern(v);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) return document.getElementById(first)?.focus();
    onSubmit(v);
  };
  return (
    <form className="card form" onSubmit={submit} noValidate>
      {serverErrors.length > 0 && <div className="error-box" role="alert"><ul>{serverErrors.map(m => <li key={m}>{m}</li>)}</ul></div>}
      <Field id="concern_type" label="Concern type" required error={errors.concern_type}>
        <select {...a11y("concern_type")} value={v.concern_type} onChange={set("concern_type")}>
          <option value="">Select a type…</option>{TYPES.map(t => <option key={t}>{t}</option>)}
        </select>
      </Field>
      <Field id="description" label="Description" required error={errors.description}>
        <textarea {...a11y("description")} rows="4" maxLength="1000" value={v.description} onChange={set("description")} />
      </Field>
      <Field id="location" label="Location" error={errors.location}>
        <input {...a11y("location")} maxLength="255" value={v.location} onChange={set("location")} />
      </Field>
      <p className="hint">Your concern will be sent as Pending. An administrator will set its priority and assign a personnel member.</p>
      <div className="row"><button className="btn primary" disabled={saving}>{saving ? "Sending…" : "Submit concern"}</button><Link className="btn" to="/">Cancel</Link></div>
    </form>
  );
}