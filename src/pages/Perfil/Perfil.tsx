import { useEffect, useState } from 'react';
import { userProfile } from '../../data/mockData';
import { loadGoogleApiCache } from '../../services/googleApi';

interface GoogleProfile {
  name: string;
  email: string;
  picture: string;
}

export default function Perfil() {
  const [googleUser, setGoogleUser] = useState<GoogleProfile | null>(null);

  useEffect(() => {
    const cache = loadGoogleApiCache();
    if (cache) {
      setGoogleUser(cache.user);
    }
  }, []);

  const currentName = googleUser?.name ?? userProfile.name;
  const currentEmail = googleUser?.email ?? userProfile.email;
  const currentPicture = googleUser?.picture;
  const currentRole = googleUser ? 'Usuário Google' : userProfile.role;

  return (
    <div className="page-perfil">
      <header className="page-header">
        <h1 className="page-title">Meu Perfil 👤</h1>
        <p className="page-description">Gerencie suas informações e metas.</p>
      </header>

      <div style={{ background: 'var(--surface-elevated)', padding: '2rem', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', gap: '2rem', alignItems: 'center', marginBottom: '2rem' }}>
          <div style={{ width: '100px', height: '100px', borderRadius: '50%', background: currentPicture ? 'transparent' : 'linear-gradient(135deg, var(--accent), var(--accent-secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', fontWeight: 'bold', overflow: 'hidden' }}>
            {currentPicture ? (
              <img src={currentPicture} alt={currentName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              currentName.charAt(0)
            )}
          </div>
          <div>
            <h2 style={{ fontSize: '1.8rem', margin: 0 }}>{currentName}</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', margin: '0.25rem 0' }}>{currentRole}</p>
            <p style={{ color: 'var(--text-secondary)' }}>📧 {currentEmail}</p>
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
