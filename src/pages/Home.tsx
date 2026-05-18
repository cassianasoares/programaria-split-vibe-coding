import { useState } from 'react';
import { todayWorkout, totalWeeklyEmails, todayEmails, upcomingAppointments } from '../data/mockData';
import WorkoutCard from '../components/WorkoutCard';
import EmailCard, { EmailStatsBadge } from '../components/EmailCard';
import Schedule from '../components/Schedule';
import TodoList, { type Todo } from '../components/TodoList';

export default function Home() {
  const unreadToday = todayEmails.filter(e => !e.read).length;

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

  const handleAddTodo = (text: string) => {
    setTodos(prev => [...prev, { id: `t-${Date.now()}`, text, completed: false }]);
  };

  const handleDeleteTodo = (id: string) => {
    setTodos(prev => prev.filter(t => t.id !== id));
  };

  return (
    <div className="page-home">
      <header className="page-header">
        <h1 className="page-title">Bom dia, Kacia! 👋</h1>
        <p className="page-description">Aqui está o seu resumo para hoje.</p>
      </header>

      <div className="home-grid">
        {/* Coluna 1: Treino, Resumo, Tarefas */}
        <div className="scrollable-col">
          <section style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>Treino em Destaque</h2>
            <WorkoutCard workout={workout} variant="default" />
          </section>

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

        </div>

        {/* Coluna 2: Emails de Hoje */}
        <div className="scrollable-col">

          <section style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>Resumo da Semana</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
              <EmailStatsBadge total={totalWeeklyEmails} unread={unreadToday} provider="Google" />
              <EmailStatsBadge total={Math.floor(totalWeeklyEmails * 0.4)} unread={Math.floor(unreadToday * 0.5)} provider="Outlook" />
            </div>
          </section>

          <section style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>Emails de Hoje</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {todayEmails.map(email => (
                <EmailCard key={email.id} email={email} />
              ))}
            </div>
          </section>
        </div>

        {/* Coluna 3: Agenda & Calendário */}
        <div className="scrollable-col">
          <section style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>Agenda & Calendário</h2>
            <Schedule appointments={upcomingAppointments} />
          </section>
        </div>
      </div>
    </div>
  );
}
