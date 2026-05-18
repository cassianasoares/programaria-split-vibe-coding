import { userProfile } from '../data/mockData';

export default function Perfil() {
  return (
    <div className="page-perfil">
      <header className="page-header">
        <h1 className="page-title">Meu Perfil 👤</h1>
        <p className="page-description">Gerencie suas informações e metas.</p>
      </header>

      <div style={{ background: 'var(--surface-elevated)', padding: '2rem', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', gap: '2rem', alignItems: 'center', marginBottom: '2rem' }}>
          <div style={{ width: '100px', height: '100px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent), var(--accent-secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', fontWeight: 'bold' }}>
            {userProfile.name.charAt(0)}
          </div>
          <div>
            <h2 style={{ fontSize: '1.8rem', margin: 0 }}>{userProfile.name}</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', margin: '0.25rem 0' }}>{userProfile.role}</p>
            <p style={{ color: 'var(--text-secondary)' }}>📍 {userProfile.location}</p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', borderTop: '1px solid var(--border)', paddingTop: '2rem' }}>
          <div style={{ background: 'var(--surface-base)', padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>Bio</p>
            <p>{userProfile.bio}</p>
          </div>
          <div style={{ background: 'var(--surface-base)', padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>Contato</p>
            <p>Email: {userProfile.email}</p>
            <p>Telefone: {userProfile.phone}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
