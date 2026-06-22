import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="app-shell">
      <header className="navbar">
        <div className="navbar-inner">
          <NavLink to="/dashboard" className="brand">
            <span className="brand-mark" aria-hidden="true" />
            ABS HOSPITAL
          </NavLink>
          <nav className="nav-links">
            <NavLink to="/dashboard" className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
              Dashboard
            </NavLink>
            <NavLink to="/doctors" className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
              All Doctors
            </NavLink>
            <NavLink to="/history" className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
              My appointments
            </NavLink>
            <div className="nav-user">
              <span className="nav-user-name">Signed in as <strong>{user?.username}</strong></span>
              <button className="btn btn-ghost" onClick={handleLogout}>Log out</button>
            </div>
          </nav>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}