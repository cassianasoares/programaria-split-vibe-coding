import { useAuth } from '../../contexts/AuthContext';

export default function Perfil() {
  const { googleUser } = useAuth();

  const name = googleUser?.name ?? '';
  const email = googleUser?.email ?? '';
  const picture = googleUser?.picture ?? '';

  return (
    <div className="page-perfil">
      <header className="page-header">
        <h1 className="page-title">Meu Perfil 👤</h1>
        <p className="page-description">Gerencie suas informações e metas.</p>
      </header>

      <div style={{ background: 'var(--surface-elevated)', padding: '2rem', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', gap: '2rem', alignItems: 'center', marginBottom: '2rem' }}>
          <div style={{ width: '100px', height: '100px', borderRadius: '50%', background: picture ? 'transparent' : 'linear-gradient(135deg, var(--accent), var(--accent-secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', fontWeight: 'bold', overflow: 'hidden' }}>
            {picture ? (
              <img src={picture} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              name.charAt(0)
            )}
          </div>
          <div>
            <h2 style={{ fontSize: '1.8rem', margin: 0 }}>{name}</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', margin: '0.25rem 0' }}>Usuário Google</p>
            <p style={{ color: 'var(--text-secondary)' }}>📧 {email}</p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', borderTop: '1px solid var(--border)', paddingTop: '2rem' }}>
          <div style={{ background: 'var(--surface-base)', padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>Bio</p>
            <p>Apaixonada por tecnologia e fitness. Sempre buscando evolução pessoal e profissional.</p>
          </div>
          <div style={{ background: 'var(--surface-base)', padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>Contato</p>
            <p>Email: {email}</p>
            <p>Localização: Rio de Janeiro - Brasil</p>
          </div>
        </div>
      </div>
    </div>
  );
}
