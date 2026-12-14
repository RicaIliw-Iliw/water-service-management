import { Link } from "react-router-dom";
export const Loading = ({ text = "Loading…" }) => <p className="state" role="status">{text}</p>;
export const Empty = ({ children }) => <p className="state">{children}</p>;
export const Flash = ({ text, onClose }) => text ? <div className="flash" role="status">{text} <button className="link-btn" onClick={onClose}>Dismiss</button></div> : null;
export const ErrorMessage = ({ message, onRetry }) => (
  <div className="error-box" role="alert">{message} {onRetry && <button className="btn" onClick={onRetry}>Try again</button>}</div>
);
export const NotFound = ({ text = "Page not found." }) => (
  <div className="state"><p>{text}</p><Link className="btn" to="/">← Back to the list</Link></div>
);
