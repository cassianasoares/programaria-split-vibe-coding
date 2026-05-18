import { NavLink } from 'react-router-dom';
import { Home, Dumbbell, User, Activity } from 'lucide-react';
import { userProfile } from '../../data/mockData';
import './Sidebar.css';

const navItems = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/treinos', label: 'Treinos', icon: Dumbbell },
  { to: '/perfil', label: 'Perfil', icon: User },
];

export default function Sidebar() {
  return (
    <aside className="sidebar" id="sidebar-nav">
      <div className="sidebar-brand">
        <Activity className="sidebar-brand-icon" size={28} />
        <span className="sidebar-brand-text">Dashboard</span>
      </div>

      <div className="sidebar-user">
        <div className="sidebar-avatar">
          {userProfile.name.charAt(0)}
        </div>
        <div className="sidebar-user-info">
          <span className="sidebar-user-name">{userProfile.name}</span>
          <span className="sidebar-user-role">{userProfile.role}</span>
        </div>
      </div>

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
              >
                <Icon size={20} />
                <span>{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-streak">
          <span className="sidebar-streak-fire">🔥</span>
          <span className="sidebar-streak-count">{userProfile.stats.streak} dias</span>
          <span className="sidebar-streak-label">de sequência</span>
        </div>
      </div>
    </aside>
  );
}
