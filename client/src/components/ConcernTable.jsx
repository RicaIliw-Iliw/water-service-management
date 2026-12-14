import ConcernRow from "./ConcernRow.jsx";
export default function ConcernTable({ rows, onDelete }) {
  return (
    <div className="table-wrap">
      <table className="table">
        <caption className="sr-only">Service concerns, newest first</caption>
        <thead><tr>{["ID", "Resident", "Type", "Priority", "Status", "Date Reported", "Actions"].map(h => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>{rows.map(c => <ConcernRow key={c.id} c={c} onDelete={onDelete} />)}</tbody>
      </table>
    </div>
  );
}
