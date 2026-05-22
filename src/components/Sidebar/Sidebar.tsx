import { NavLink } from 'react-router-dom';
import { Home, Dumbbell, LogOut } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import './Sidebar.css';

export default function Sidebar() {
  const { googleUser, isSignedIn, logout } = useAuth();

  if (!isSignedIn) return null;

  return (
    <aside className="sidebar" role="navigation" aria-label="Navegação principal">
      <div className="sidebar-profile">
        <NavLink to="/perfil" aria-label="Perfil">
          <img
            src={googleUser!.picture}
            alt={googleUser!.name}
            className="sidebar-avatar"
          />
        </NavLink>
        <div className="sidebar-profile-info">
          <div className="sidebar-profile-name">{googleUser!.name}</div>
          <button className="sidebar-profile-logout" onClick={logout} aria-label="Sair">
            <LogOut size={14} /> Sair
          </button>
        </div>
      </div>

      <nav className="sidebar-nav">
        <ul className="sidebar-nav-list">
          <li>
            <NavLink
              to="/"
              className={({ isActive }) => `sidebar-nav-link ${isActive ? 'sidebar-nav-link--active' : ''}`}
              aria-label="Home"
            >
              <Home size={20} />
              <span className="sidebar-nav-text">Home</span>
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/Training"
              className={({ isActive }) => `sidebar-nav-link ${isActive ? 'sidebar-nav-link--active' : ''}`}
              aria-label="Training"
            >
              <Dumbbell size={20} />
              <span className="sidebar-nav-text">Training</span>
            </NavLink>
          </li>
        </ul>
      </nav>
    </aside>
  );
}
