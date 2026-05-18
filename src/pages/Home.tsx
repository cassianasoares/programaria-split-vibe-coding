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

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
        <section>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>Treino em Destaque</h2>
          <WorkoutCard workout={todayWorkout} variant="highlight" />
        </section>

        <section>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>Resumo da Semana</h2>
          <EmailStatsBadge total={totalWeeklyEmails} unread={unreadToday} />
        </section>
      </div>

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
