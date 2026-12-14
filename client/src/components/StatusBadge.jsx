export default function StatusBadge({ value }) {
  return value ? <span className={"badge s-" + value.replace(" ", "-")}>{value}</span> : <span className="muted">—</span>;
}
