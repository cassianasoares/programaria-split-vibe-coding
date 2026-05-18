import { todayWorkout, totalWeeklyEmails, todayEmails } from '../data/mockData';
import WorkoutCard from '../components/WorkoutCard';
import EmailCard, { EmailStatsBadge } from '../components/EmailCard';

export default function Home() {
  const unreadToday = todayEmails.filter(e => !e.read).length;

  return (
    <div className="page-home">
      <header className="page-header">
        <h1 className="page-title">Bom dia, Kacia! 👋</h1>
        <p className="page-description">Aqui está o seu resumo para hoje.</p>
      </header>

      <section style={{ marginBottom: '2.5rem' }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>Treino em Destaque</h2>
        <WorkoutCard workout={todayWorkout} variant="default" />
      </section>

      <section style={{ marginBottom: '3rem' }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>Resumo da Semana</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
          <EmailStatsBadge total={totalWeeklyEmails} unread={unreadToday} provider="Google" />
          <EmailStatsBadge total={Math.floor(totalWeeklyEmails * 0.4)} unread={Math.floor(unreadToday * 0.5)} provider="Outlook" />
        </div>
      </section>

      <section>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>Emails de Hoje</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {todayEmails.map(email => (
            <EmailCard key={email.id} email={email} />
          ))}
        </div>
      </section>
    </div>
  );
}
