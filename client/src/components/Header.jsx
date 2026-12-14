import { Link } from "react-router-dom";
import RoleSwitcher from "./RoleSwitcher.jsx";
export default function Header() {
  return (
    <header className="top">
      <a className="skip" href="#main">Skip to content</a>
      <Link to="/" className="brand">💧 Water Management System</Link>
      <RoleSwitcher />
    </header>
  );
}