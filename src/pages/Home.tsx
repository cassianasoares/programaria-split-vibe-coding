import { useEffect, useState } from 'react';
import { todayWorkout, type Email, type Appointment } from '../data/mockData';
import { initGoogleClient, signInWithGoogle, type GoogleProfile } from '../services/googleApi';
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
  const [googleTotalEmails, setGoogleTotalEmails] = useState<number | null>(null);
  const [googleUnreadEmails, setGoogleUnreadEmails] = useState<number | null>(null);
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
  }, []);

  const handleGoogleSignIn = async () => {
    setLoadingGoogle(true);

    try {
      setGoogleError(null);
      const result = await signInWithGoogle();
      setGoogleSignedIn(true);
      setGoogleUser(result.user);
      setGoogleEmails(result.emails);
      setGoogleTotalEmails(result.totalEmails);
      setGoogleUnreadEmails(result.unreadEmails);
      setGoogleAppointments(result.appointments);
      window.localStorage.setItem('googleUser', JSON.stringify(result.user));
    } catch (error) {
      console.error('Falha no login Google:', error);
      setGoogleError('Não foi possível se logar no momento. Tente novamente.');
    } finally {
      setLoadingGoogle(false);
    }
  };

  const emails = googleEmails ?? [];
  const totalEmails = googleTotalEmails ?? 0;
  const unreadEmails = googleUnreadEmails ?? 0;
  const appointments = googleAppointments ?? [];

  const handleAddTodo = (text: string) => {
    setTodos(prev => [...prev, { id: `t-${Date.now()}`, text, completed: false }]);
  };

  const handleDeleteTodo = (id: string) => {
    setTodos(prev => prev.filter(t => t.id !== id));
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
      <header className="page-header">
        <h1 className="page-title">Bom dia, {googleUser?.name ?? 'Kacia'}! 👋</h1>
        <p className="page-description">Seu dashboard está conectado ao Google.</p>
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
                <EmailStatsBadge total={totalEmails} label="emails da semana" />
              <EmailStatsBadge total={unreadEmails} label="emails da semana não lidos" />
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
            <Schedule appointments={appointments} />
          </section>
        </div>
      </div>
    </div>
  );
}
