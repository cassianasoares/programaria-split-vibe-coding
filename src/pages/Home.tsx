import { useEffect, useState } from 'react';
import { todayWorkout, type Email, type Appointment } from '../data/mockData';
import { initGoogleClient, signInWithGoogle, loadGoogleApiCache, clearGoogleApiCache, fetchGoogleCalendarEventsForRange, type GoogleProfile } from '../services/googleApi';
import WorkoutCard from '../components/WorkoutCard';
import EmailCard, { EmailStatsBadge } from '../components/EmailCard';
import Schedule from '../components/Schedule';
import TodoList, { type Todo } from '../components/TodoList';

export default function Home() {
  const [googleSignedIn, setGoogleSignedIn] = useState(false);
  const [loadingGoogle, setLoadingGoogle] = useState(false);
  const [googleError, setGoogleError] = useState<string | null>(null);
  const [googleUser, setGoogleUser] = useState<GoogleProfile | null>(null);
  const [googleEmails, setGoogleEmails] = useState<Email[] | null>(null);
  const [googleAppointments, setGoogleAppointments] = useState<Appointment[] | null>(null);

  const [workout, setWorkout] = useState(todayWorkout);
  const [todos, setTodos] = useState<Todo[]>([
    { id: 't-1', text: 'Revisar PR #342', completed: false },
    { id: 't-workout', text: `Treino: ${workout.title}`, completed: workout.completed, isWorkout: true },
    { id: 't-2', text: 'Responder emails da diretoria', completed: true },
  ]);

  const handleToggleTodo = (id: string) => {
    setTodos(prev => prev.map(t => {
      if (t.id === id) {
        const newCompleted = !t.completed;
        if (t.isWorkout) {
          setWorkout({ ...workout, completed: newCompleted });
        }
        return { ...t, completed: newCompleted };
      }
      return t;
    }));
  };

  const handleEditTodo = (id: string, newText: string) => {
    setTodos(prev => prev.map(t => t.id === id ? { ...t, text: newText } : t));
  };

  useEffect(() => {
    initGoogleClient().catch(() => undefined);
    const cache = loadGoogleApiCache();
    if (cache) {
      setGoogleUser(cache.user);
      setGoogleEmails(cache.emails);
      setGoogleAppointments(cache.appointments);
      setGoogleSignedIn(true);
    }
  }, []);

  const handleGoogleSignIn = async () => {
    setLoadingGoogle(true);

    try {
      setGoogleError(null);
      const result = await signInWithGoogle();
      setGoogleSignedIn(true);
      setGoogleUser(result.user);
      setGoogleEmails(result.emails);
      setGoogleAppointments(result.appointments);
    } catch (error) {
      console.error('Falha no login Google:', error);
      setGoogleError('Não foi possível se logar no momento. Tente novamente.');
    } finally {
      setLoadingGoogle(false);
    }
  };

  const emails = googleEmails ?? [];
  const appointments = googleAppointments ?? [];

  const getWeekBoundsLocal = () => {
    const now = new Date();
    const day = now.getDay();
    const monday = new Date(now);
    monday.setDate(now.getDate() - ((day + 6) % 7));
    monday.setHours(0, 0, 0, 0);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    sunday.setHours(23, 59, 59, 999);
    return { start: monday, end: sunday };
  };

  const weekBounds = getWeekBoundsLocal();
  const weekEmails = emails.filter(e => {
    if (!e.date) return false;
    const d = new Date(e.date + 'T00:00:00');
    return d >= weekBounds.start && d <= weekBounds.end;
  });
  const weekTotal = weekEmails.length;
  const weekUnread = weekEmails.filter(e => !e.read).length;

  const handleAddTodo = (text: string) => {
    setTodos(prev => [...prev, { id: `t-${Date.now()}`, text, completed: false }]);
  };

  const handleDeleteTodo = (id: string) => {
    setTodos(prev => prev.filter(t => t.id !== id));
  };

  const handleLogout = () => {
    setGoogleSignedIn(false);
    setGoogleUser(null);
    setGoogleEmails(null);
    setGoogleAppointments(null);
    setGoogleError(null);
    clearGoogleApiCache();
  };

  const handleMonthChange = async (year: number, month: number) => {
    try {
      // month is 0-based
      const start = new Date(year, month, 1);
      const end = new Date(year, month + 1, 0);
      const startIso = new Date(start.getFullYear(), start.getMonth(), 1).toISOString();
      const endIso = new Date(end.getFullYear(), end.getMonth(), end.getDate(), 23, 59, 59, 999).toISOString();

      const events = await fetchGoogleCalendarEventsForRange(startIso, endIso);
      setGoogleAppointments(events);

      // update session cache if present
      try {
        const existing = loadGoogleApiCache();
        if (existing) {
          const updated = { ...existing, appointments: events, cachedAt: new Date().toISOString() };
          window.sessionStorage.setItem('googleDashboardCache', JSON.stringify(updated));
        }
      } catch (err) {
        // ignore cache write errors
      }
    } catch (err) {
      console.error('Falha ao carregar eventos do mês:', err);
    }
  };

  if (!googleSignedIn) {
    return (
      <div className="page-home">
        <header className="page-header">
          <h1 className="page-title">Olá, Kacia! 👋</h1>
          <p className="page-description">Faça login com Google para acessar o dashboard com seus dados reais.</p>
          <div
            style={{
              marginTop: '1rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              padding: '1rem',
              background: 'var(--surface-elevated)',
              border: '1px solid var(--border)',
              borderRadius: '1rem',
            }}
          >
            <div>
              <strong>Entrar com Google</strong>
              <p style={{ margin: '0.5rem 0 0', color: 'var(--text-muted)' }}>
                Entre com sua conta para carregar emails reais do Gmail e eventos reais do Google Calendar desta semana.
              </p>
            </div>
            {googleError && (
              <div style={{ color: '#d9534f', fontSize: '0.95rem' }}>{googleError}</div>
            )}
            <button
              onClick={handleGoogleSignIn}
              disabled={loadingGoogle}
              style={{
                border: 'none',
                borderRadius: '999px',
                padding: '0.85rem 1.25rem',
                background: '#4285F4',
                color: 'white',
                fontWeight: 700,
                cursor: 'pointer',
                alignSelf: 'start',
              }}
            >
              {loadingGoogle ? 'Carregando...' : 'Entrar com Google'}
            </button>
          </div>
        </header>
      </div>
    );
  }

  return (
    <div className="page-home">
      <header className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
        <div>
          <h1 className="page-title">Bom dia, {googleUser?.name ?? 'Kacia'}! 👋</h1>
          <p className="page-description">Seu dashboard está conectado ao Google.</p>
        </div>
        <button
          onClick={handleLogout}
          style={{
            border: '1px solid var(--border)',
            borderRadius: '999px',
            padding: '0.75rem 1rem',
            background: 'transparent',
            color: 'var(--text-primary)',
            cursor: 'pointer',
            fontWeight: 700,
          }}
        >
          Sair
        </button>
      </header>
      <div className="home-grid">
        <div className="scrollable-col">
          <section style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>Treino em Destaque</h2>
            <WorkoutCard workout={workout} variant="default" />
          </section>

          <section style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>Resumo da Semana</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
                <EmailStatsBadge total={weekTotal} label="emails desta semana" />
                <EmailStatsBadge total={weekUnread} label="não lidos esta semana" />
              </div>
          </section>

          <section style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>Emails de Hoje</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {emails.map(email => (
                <EmailCard key={email.id} email={email} />
              ))}
            </div>
          </section>
        </div>
        
        <div className="scrollable-col home-right-panel">
          <section style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>Minhas Tarefas</h2>
            <TodoList 
              todos={todos} 
              onToggle={handleToggleTodo} 
              onEdit={handleEditTodo}
              onAdd={handleAddTodo}
              onDelete={handleDeleteTodo}
            />
          </section>

          <section style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>Agenda & Calendário</h2>
            <Schedule appointments={appointments} onMonthChange={handleMonthChange} />
          </section>
        </div>
      </div>
    </div>
  );
}
