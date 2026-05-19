import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Dumbbell, User } from 'lucide-react';
import { loadGoogleApiCache } from '../../services/googleApi';
import './Sidebar.css';

interface GoogleProfile {
  name: string;
  email: string;
  picture: string;
}

const navItems = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/treinos', label: 'Treinos', icon: Dumbbell },
  { to: '/perfil', label: 'Perfil', icon: User },
];

export default function Sidebar() {
  const [googleUser, setGoogleUser] = useState<GoogleProfile | null>(null);

  useEffect(() => {
    const cache = loadGoogleApiCache();
    if (cache) {
      setGoogleUser(cache.user);
    }
  }, []);

  return (
    <aside className="sidebar" id="sidebar-nav">
      <nav className="sidebar-nav">
        <ul className="sidebar-nav-list">
          {navItems.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `sidebar-nav-link ${isActive ? 'sidebar-nav-link--active' : ''}`
                }
                id={`nav-${label.toLowerCase()}`}
                aria-label={label}
              >
                {label === 'Perfil' && googleUser ? (
                  <img
                    src={googleUser.picture}
                    alt={googleUser.name}
                    className="sidebar-nav-avatar"
                  />
                ) : (
                  <Icon size={20} />
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
