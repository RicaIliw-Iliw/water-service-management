export default function SearchBar({ value, onChange }) {
  return (
    <div className="field grow">
      <label htmlFor="search">Search</label>
      <input id="search" type="search" placeholder="Resident, type, description or location…" value={value} onChange={e => onChange(e.target.value)} />
    </div>
  );
}
