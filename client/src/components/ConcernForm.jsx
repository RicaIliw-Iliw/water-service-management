import { useState } from "react";
import { Link } from "react-router-dom";
import { TYPES, STATUSES, PRIORITIES, today, validateConcern } from "../validate.js";

export function Field({ id, label, error, required, children }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}{required && <span aria-hidden="true"> *</span>}</label>
      {children}
      {error && <p className="field-error" id={id + "-err"}>{error}</p>}
    </div>
  );
}
export default function ConcernForm({ initial, residents, personnel, onSubmit, saving, serverErrors = [], submitLabel }) {
  const [v, setV] = useState(initial);
  const [errors, setErrors] = useState({});
  const set = k => e => setV({ ...v, [k]: e.target.value });
  const a11y = k => ({ id: k, "aria-invalid": !!errors[k], "aria-describedby": errors[k] ? k + "-err" : undefined });

  const submit = e => {
    e.preventDefault();
    const found = validateConcern(v);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) return document.getElementById(first)?.focus();
    onSubmit(v);
  };
  return (
    <form className="card form" onSubmit={submit} noValidate>
      {serverErrors.length > 0 && <div className="error-box" role="alert"><ul>{serverErrors.map(m => <li key={m}>{m}</li>)}</ul></div>}
      <Field id="resident_id" label="Resident" required error={errors.resident_id}>
        <select {...a11y("resident_id")} value={v.resident_id} onChange={set("resident_id")}>
          <option value="">Select a resident…</option>{residents.map(r => <option key={r.id} value={r.id}>{r.full_name}</option>)}
        </select>
      </Field>
      <div className="grid2">
        <Field id="concern_type" label="Concern type" required error={errors.concern_type}>
          <select {...a11y("concern_type")} value={v.concern_type} onChange={set("concern_type")}>
            <option value="">Select a type…</option>{TYPES.map(t => <option key={t}>{t}</option>)}
          </select>
        </Field>
        <Field id="date_reported" label="Date reported" required error={errors.date_reported}>
          <input {...a11y("date_reported")} type="date" max={today()} value={v.date_reported} onChange={set("date_reported")} />
        </Field>
      </div>
      <Field id="description" label="Description" required error={errors.description}>
        <textarea {...a11y("description")} rows="4" maxLength="1000" value={v.description} onChange={set("description")} />
      </Field>
      <Field id="location" label="Location" error={errors.location}>
        <input {...a11y("location")} maxLength="255" value={v.location} onChange={set("location")} />
      </Field>
      <div className="grid3">
        <Field id="priority" label="Priority" error={errors.priority}>
          <select {...a11y("priority")} value={v.priority} onChange={set("priority")}>
            <option value="">Not set</option>{PRIORITIES.map(p => <option key={p}>{p}</option>)}
          </select>
        </Field>
        <Field id="status" label="Status" required error={errors.status}>
          <select {...a11y("status")} value={v.status} onChange={set("status")}>{STATUSES.map(s => <option key={s}>{s}</option>)}</select>
        </Field>
        <Field id="personnel_id" label="Assigned personnel" error={errors.personnel_id}>
          <select {...a11y("personnel_id")} value={v.personnel_id} onChange={set("personnel_id")}>
            <option value="">— Unassigned —</option>{personnel.map(p => <option key={p.id} value={p.id}>{p.full_name}</option>)}
          </select>
        </Field>
      </div>
      <p className="hint">Pending concerns have no assigned personnel; every other status needs one. Changing the personnel keeps the previous assignment as history.</p>
      <div className="row"><button className="btn primary" disabled={saving}>{saving ? "Saving…" : submitLabel}</button>
        <Link className="btn" to="/">Cancel</Link></div>
    </form>
  );
}