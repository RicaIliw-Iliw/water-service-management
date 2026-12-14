import { createContext, useContext, useState } from "react";

// Which account the user is "viewing as". Kept in the browser so it survives a refresh.
const KEY = "wsms_actor";
let current = { role: "admin", id: "", name: "Admin" };
try {
  const saved = JSON.parse(localStorage.getItem(KEY));
  if (saved && (saved.role === "admin" || (["resident", "personnel"].includes(saved.role) && saved.id))) current = saved;
} catch { /* ignore */ }

export const getActor = () => current;           // used by api.js to send the X-Role headers
const Ctx = createContext(null);
export function ActorProvider({ children }) {
  const [actor, setActor] = useState(current);
  const change = a => { current = a; try { localStorage.setItem(KEY, JSON.stringify(a)); } catch { /* ignore */ } setActor(a); };
  return <Ctx.Provider value={{ actor, change }}>{children}</Ctx.Provider>;
}
export const useActor = () => useContext(Ctx);