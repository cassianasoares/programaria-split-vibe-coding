import { useEffect, useState } from 'react';
import { type Email, type Appointment } from '../../data/mockData';
import { initGoogleClient, signInWithGoogle, loadGoogleApiCache, fetchGoogleCalendarEventsForRange } from '../../services/googleApi';
import { useAuth } from '../../contexts/AuthContext';
import { useWorkouts } from '../../contexts/WorkoutsContext';
import WorkoutCard from '../../components/WorkoutCard';
import EmailCard, { EmailStatsBadge } from '../../components/EmailCard';
import Schedule from '../../components/Schedule';
import TodoList, { type Todo } from '../../components/TodoList';

export default function Home() {
  const { googleUser, isSignedIn, setGoogleUser } = useAuth();
  const { todayWorkouts, workouts, saveWorkouts } = useWorkouts();

  const [loadingGoogle, setLoadingGoogle] = useState(false);
  const [googleError, setGoogleError] = useState<string | null>(null);
  const [googleEmails, setGoogleEmails] = useState<Email[] | null>(null);
  const [googleAppointments, setGoogleAppointments] = useState<Appointment[] | null>(null);

  const [todos, setTodos] = useState<Todo[]>(() => {
    try {
      const raw = window.sessionStorage.getItem('dashboardTodos');
      if (raw) return JSON.parse(raw) as Todo[];
    } catch { /* ignore */ }
    return [];
  });

  // Carrega dados do cache ao inicializar
  useEffect(() => {
    initGoogleClient().catch(() => undefined);
    const cache = loadGoogleApiCache();
    if (cache) {
      setGoogleEmails(cache.emails);
      setGoogleAppointments(cache.appointments);
    }
  }, []);

  // Sincroniza todos os Training de hoje no TodoList
  useEffect(() => {
    setTodos(prev => {
      // Remove todos os todos de treino anteriores
      const nonWorkoutTodos = prev.filter(t => !t.isWorkout);

      if (todayWorkouts.length === 0) return nonWorkoutTodos;

      // Cria um todo para cada treino de hoje, preservando o estado completed se já existia
      const workoutTodos: Todo[] = todayWorkouts.map(w => {
        const existing = prev.find(t => t.id === `t-workout-${w.id}`);
        return {
          id: `t-workout-${w.id}`,
          text: `Treino: ${w.title}`,
          completed: existing ? existing.completed : w.completed,
          isWorkout: true,
        };
      });

      return [...workoutTodos, ...nonWorkoutTodos];
    });
  }, [todayWorkouts]);

  const handleToggleTodo = (id: string) => {
    setTodos(prev =>
      prev.map(t => {
        if (t.id !== id) return t;
        const newCompleted = !t.completed;

        // Se é um todo de treino, sincroniza o completed de volta ao contexto
        if (t.isWorkout) {
          const workoutId = id.replace('t-workout-', '');
          const updated = workouts.map(w =>
            w.id === workoutId ? { ...w, completed: newCompleted } : w
          );
          saveWorkouts(updated);
        }

        return { ...t, completed: newCompleted };
      })
    );
  };

  const handleEditTodo = (id: string, newText: string) => {
    setTodos(prev => prev.map(t => (t.id === id ? { ...t, text: newText } : t)));
  };

  const handleGoogleSignIn = async () => {
    setLoadingGoogle(true);
    try {
      setGoogleError(null);
      const result = await signInWithGoogle();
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
  const dayTotal = weekEmails.length;
  const dayUnread = weekEmails.filter(e => !e.read).length;

  const handleAddTodo = (text: string) => {
    setTodos(prev => [...prev, { id: `t-${Date.now()}`, text, completed: false }]);
  };

  const handleDeleteTodo = (id: string) => {
    setTodos(prev => prev.filter(t => t.id !== id));
  };

  // Persiste todos no sessionStorage
  useEffect(() => {
    try {
      window.sessionStorage.setItem('dashboardTodos', JSON.stringify(todos));
    } catch { /* ignore */ }
  }, [todos]);

  const handleMonthChange = async (year: number, month: number) => {
    try {
      const startIso = new Date(year, month, 1).toISOString();
      const endIso = new Date(year, month + 1, 0, 23, 59, 59, 999).toISOString();
      const events = await fetchGoogleCalendarEventsForRange(startIso, endIso);
      setGoogleAppointments(events);
      try {
        const existing = loadGoogleApiCache();
        if (existing) {
          window.sessionStorage.setItem('googleDashboardCache', JSON.stringify({
            ...existing, appointments: events, cachedAt: new Date().toISOString(),
          }));
        }
      } catch { /* ignore */ }
    } catch (err) {
      console.error('Falha ao carregar eventos do mês:', err);
    }
  };

  if (!isSignedIn) {
    return (
      <div className="page-home">
        <header className="page-header">
          <h1 className="page-title">Olá! 👋</h1>
          <p className="page-description">Faça login com Google para acessar o dashboard com seus dados reais.</p>
          <div style={{
            marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem',
            padding: '1rem', background: 'var(--surface-elevated)',
            border: '1px solid var(--border)', borderRadius: '1rem',
          }}>
            <div>
              <strong>Entrar com Google</strong>
              <p style={{ margin: '0.5rem 0 0', color: 'var(--text-muted)' }}>
                Entre com sua conta para carregar emails reais do Gmail e eventos reais do Google Calendar desta semana.
              </p>
            </div>
            {googleError && <div style={{ color: '#d9534f', fontSize: '0.95rem' }}>{googleError}</div>}
            <button
              onClick={handleGoogleSignIn}
              disabled={loadingGoogle}
              style={{
                border: 'none', borderRadius: '999px', padding: '0.85rem 1.25rem',
                background: '#4285F4', color: 'white', fontWeight: 700,
                cursor: 'pointer', alignSelf: 'start',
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
      </header>

      <div className="home-grid">
        <div className="scrollable-col">

          <section style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>
              {todayWorkouts.length > 1 ? 'Training de Hoje' : 'Treino em Destaque'}
            </h2>
            {todayWorkouts.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {todayWorkouts.map(w => (
                  <WorkoutCard key={w.id} workout={w} variant="default" />
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                Nenhum treino agendado para hoje.
              </p>
            )}
          </section>

          <section style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>
              Resumo de Hoje
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
              <EmailStatsBadge total={dayTotal} label="emails desta semana" />
              <EmailStatsBadge total={dayUnread} label="não lidos esta semana" />
            </div>
          </section>

          <section style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>
              Emails da Semana
            </h2>
            <div
              style={{
                display: 'flex', flexDirection: 'column', gap: '1rem',
                ...(emails.length > 10 && { maxHeight: '700px', overflowY: 'auto', paddingRight: '0.5rem' }),
              }}
              className={emails.length > 10 ? 'emails-scroll' : ''}
            >
              {emails.map(email => (
                <div key={email.id} style={{ flexShrink: 0 }}>
                  <EmailCard email={email} />
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="scrollable-col home-right-panel">
          <section style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>
              Minhas Tarefas
            </h2>
            <TodoList
              todos={todos}
              onToggle={handleToggleTodo}
              onEdit={handleEditTodo}
              onAdd={handleAddTodo}
              onDelete={handleDeleteTodo}
            />
          </section>

          <section style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>
              Agenda & Calendário
            </h2>
            <Schedule appointments={appointments} onMonthChange={handleMonthChange} />
          </section>
        </div>
      </div>
    </div>
  );
}
