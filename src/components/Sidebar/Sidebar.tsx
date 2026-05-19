import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Dumbbell } from 'lucide-react';
import { loadGoogleApiCache, clearGoogleApiCache } from '../../services/googleApi';
import './Sidebar.css';
  const handleLogout = () => {
    try {
      clearGoogleApiCache();
    } catch (err) {
      // ignore
    }
    // reload to reset app state and show login screen
    window.location.reload();
  };
interface GoogleProfile {
  name: string;
  email: string;
  picture: string;
}

export default function Sidebar() {
  const [googleUser, setGoogleUser] = useState<GoogleProfile | null>(null);

  useEffect(() => {
    const cache = loadGoogleApiCache();
    if (cache) setGoogleUser(cache.user);
  }, []);

  

  return (
    <div className="topbar" role="navigation" aria-label="Navegação principal">
      <div className="topbar-group topbar-group--pages">
        <NavLink to="/" className={({ isActive }) => `topbar-link ${isActive ? 'topbar-link--active' : ''}`} aria-label="Home">
          <Home size={20} />
        </NavLink>

        <NavLink to="/treinos" className={({ isActive }) => `topbar-link ${isActive ? 'topbar-link--active' : ''}`} aria-label="Treinos">
          <Dumbbell size={20} />
        </NavLink>
      </div>

      <div className="topbar-separator" />

      <div className="topbar-group topbar-group--profile">
        {googleUser ? (
          <div className="topbar-profile">
            <NavLink to="/perfil" aria-label="Perfil">
              <img src={googleUser.picture} alt={googleUser.name} className="topbar-profile__avatar" />
            </NavLink>
            <div className="topbar-profile__info">
              <div className="topbar-profile__name">{googleUser.name}</div>
              <button className="topbar-profile__logout" onClick={handleLogout}>Sair</button>
            </div>
          </div>
        ) : (
          <div className="topbar-profile topbar-profile--placeholder">Perfil</div>
        )}
      </div>
    </div>
  );
}

