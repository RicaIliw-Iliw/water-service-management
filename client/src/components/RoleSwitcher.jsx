import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useActor } from "../actor.jsx";
import { getResidents, getPersonnel } from "../api.js";

// Dropdown to choose which account type to view the system as.
export default function RoleSwitcher() {
  const { actor, change } = useActor(), navigate = useNavigate();
  const [people, setPeople] = useState({ resident: [], personnel: [] });
  useEffect(() => {
    Promise.all([getResidents(), getPersonnel()]).then(([resident, personnel]) => setPeople({ resident, personnel })).catch(() => {});
  }, []);
  const pickRole = role => {
    if (role === "admin") change({ role, id: "", name: "Admin" });
    else { const first = people[role][0]; if (!first) return; change({ role, id: String(first.id), name: first.full_name }); }
    navigate("/");
  };
  const pickPerson = id => {
    const p = people[actor.role].find(x => String(x.id) === id);
    if (p) { change({ role: actor.role, id, name: p.full_name }); navigate("/"); }
  };
  return (
    <div className="switcher">
      <label htmlFor="acct-role">View as</label>
      <select id="acct-role" value={actor.role} onChange={e => pickRole(e.target.value)}>
        <option value="admin">Admin</option>
        <option value="resident" disabled={!people.resident.length}>Resident</option>
        <option value="personnel" disabled={!people.personnel.length}>Personnel</option>
      </select>
      {actor.role !== "admin" && (
        <select aria-label={actor.role === "resident" ? "Which resident" : "Which personnel"} value={actor.id} onChange={e => pickPerson(e.target.value)}>
          {people[actor.role].map(p => <option key={p.id} value={p.id}>{p.full_name}</option>)}
        </select>
      )}
    </div>
  );
}