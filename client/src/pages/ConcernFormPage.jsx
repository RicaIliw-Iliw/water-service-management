import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getConcern, createConcern, updateConcern, getResidents, getPersonnel } from "../api.js";
import { useActor } from "../actor.jsx";
import ConcernForm from "../components/ConcernForm.jsx";
import ResidentConcernForm from "../components/ResidentConcernForm.jsx";
import ConcernStatusForm from "../components/ConcernStatusForm.jsx";
import { Loading, ErrorMessage, NotFound } from "../components/Feedback.jsx";
import { concernCode } from "../components/ConcernRow.jsx";
import { today } from "../validate.js";

const BLANK = { resident_id: "", concern_type: "", description: "", location: "", priority: "", status: "Pending", date_reported: today(), personnel_id: "" };
export default function ConcernFormPage() {
  const { id } = useParams(), navigate = useNavigate(), editing = !!id;
  const { actor } = useActor(), role = actor.role;
  const blocked = (role === "resident" && editing) || (role !== "resident" && !editing);   // only residents add concerns
  const [initial, setInitial] = useState(editing ? null : BLANK);
  const [residents, setResidents] = useState(null), [personnel, setPersonnel] = useState([]);
  const [error, setError] = useState(""), [missing, setMissing] = useState(false), [saving, setSaving] = useState(false), [serverErrors, setServerErrors] = useState([]);

  useEffect(() => {
    if (blocked) return;
    if (role === "admin") Promise.all([getResidents(), getPersonnel()]).then(([r, p]) => { setResidents(r); setPersonnel(p); }).catch(e => setError(e.message));
    else setResidents([]);   // residents and personnel do not need the dropdown lists
    if (editing) getConcern(id).then(c => setInitial(role === "admin"
      ? { ...BLANK, ...c, location: c.location || "", priority: c.priority || "", personnel_id: c.personnel_id ? String(c.personnel_id) : "", resident_id: String(c.resident_id) }
      : c)).catch(e => e.status === 404 ? setMissing(true) : setError(e.message));
  }, [id]);

  const save = async values => {
    setSaving(true); setServerErrors([]);
    try {
      const saved = editing ? await updateConcern(id, values) : await createConcern(values);
      navigate("/", { state: { flash: `${concernCode(saved.id)} was ${editing ? "updated" : role === "resident" ? "submitted" : "added"} successfully.` } });
    } catch (e) { setServerErrors(e.errors?.length ? e.errors : [e.message]); setSaving(false); }
  };
  if (blocked) return <NotFound text="Your account type cannot open this page." />;
  if (missing) return <NotFound text="Sorry, that concern was not found." />;
  if (error) return <ErrorMessage message={error} />;
  if (!initial || !residents) return <Loading />;
  const title = role === "resident" ? "Report a Concern" : role === "personnel" ? `Update ${concernCode(id)}` : editing ? `Edit ${concernCode(id)}` : "Add Service Concern";
  const common = { onSubmit: save, saving, serverErrors };
  return (
    <>
      <div className="page-head"><h1>{title}</h1></div>
      {role === "resident" ? <ResidentConcernForm {...common} />
        : role === "personnel" ? <ConcernStatusForm concern={initial} {...common} />
        : <ConcernForm initial={initial} residents={residents} personnel={personnel} submitLabel={editing ? "Save changes" : "Add concern"} {...common} />}
    </>
  );
}