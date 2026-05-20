import { NavLink } from 'react-router-dom';
import { Home, Dumbbell } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import './Sidebar.css';

export default function Sidebar() {
  const { googleUser, isSignedIn, logout } = useAuth();

  // Oculta a topbar completamente quando não está logado
  if (!isSignedIn) return null;

  return (
    <div className="topbar" role="navigation" aria-label="Navegação principal">
      <div className="topbar-group topbar-group--pages">
        <NavLink
          to="/"
          className={({ isActive }) => `topbar-link ${isActive ? 'topbar-link--active' : ''}`}
          aria-label="Home"
        >
          <Home size={20} />
        </NavLink>

        <NavLink
          to="/treinos"
          className={({ isActive }) => `topbar-link ${isActive ? 'topbar-link--active' : ''}`}
          aria-label="Treinos"
        >
          <Dumbbell size={20} />
        </NavLink>
      </div>

      <div className="topbar-separator" />

      <div className="topbar-group topbar-group--profile">
        <div className="topbar-profile">
          <NavLink to="/perfil" aria-label="Perfil">
            <img
              src={googleUser!.picture}
              alt={googleUser!.name}
              className="topbar-profile__avatar"
            />
          </NavLink>
          <div className="topbar-profile__info">
            <div className="topbar-profile__name">{googleUser!.name}</div>
            <button className="topbar-profile__logout" onClick={logout}>
              Sair
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
