// Every fetch call lives here. Online: the Vercel API URL. Locally: falls back to your laptop's Express.
import { getActor } from "./actor.jsx";
const API = (import.meta.env.VITE_API_URL || "http://localhost:3000") + "/api";

export class ApiError extends Error {
  constructor(message, errors = [], status = 0) { super(message); this.errors = errors; this.status = status; }
}

const actorHeaders = () => {
  const a = getActor();
  return a.role === "admin" ? { "X-Role": "admin" } : { "X-Role": a.role, "X-User-Id": String(a.id) };
};

async function request(path, options = {}) {
  let res;
  try { res = await fetch(API + path, { headers: { "Content-Type": "application/json", ...actorHeaders() }, ...options }); }
  catch { throw new ApiError("Cannot reach the server. Please check your connection and try again."); }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(data?.error || "Something went wrong", data?.errors || [], res.status);
  if (data === null) throw new ApiError("The server sent an unexpected reply. Check the API address.");
  return data;
}
export const getConcerns = params => request("/concerns?" + new URLSearchParams(Object.entries(params).filter(([, v]) => v)));
export const getConcern = id => request(`/concerns/${id}`);
export const createConcern = body => request("/concerns", { method: "POST", body: JSON.stringify(body) });
export const updateConcern = (id, body) => request(`/concerns/${id}`, { method: "PUT", body: JSON.stringify(body) });
export const deleteConcern = id => request(`/concerns/${id}`, { method: "DELETE" });
export const getResidents = () => request("/residents");
export const getPersonnel = () => request("/personnel");
