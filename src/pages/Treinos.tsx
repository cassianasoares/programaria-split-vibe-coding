import { useState } from 'react';
import type { FormEvent } from 'react';
import { weeklyWorkouts, type Workout } from '../data/mockData';
import WorkoutCard from '../components/WorkoutCard';
import { fetchWorkoutsFromSheet, loadSheetWorkoutsCache, appendWorkoutToSheet, deleteWorkoutInSheet, saveSheetWorkoutsCache } from '../services/googleApi';
import './Treinos.css';

const DEFAULT_SPREADSHEET_ID = '1JKEWdaBsYtKiv6bVdPCNa5TbXm69N_WSi9E9nZAtxW0';

export default function Treinos() {
  const [spreadsheetId, setSpreadsheetId] = useState(DEFAULT_SPREADSHEET_ID);
  const [workouts, setWorkouts] = useState<Workout[]>(() => {
    const cached = loadSheetWorkoutsCache();
    if (cached && Array.isArray(cached.workouts)) return cached.workouts as Workout[];
    return weeklyWorkouts;
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingWorkout, setEditingWorkout] = useState<Workout | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const initialWorkoutForm = (): Workout => ({
    id: `local-${Date.now()}`,
    title: '',
    description: '',
    duration: '',
    calories: undefined,
    type: 'strength',
    exercises: [],
    completed: false,
    date: new Date().toISOString().slice(0, 10),
    dayOfWeek: '',
  });

  const openAddModal = () => {
    setEditingWorkout(initialWorkoutForm());
    setModalOpen(true);
  };

  const openEditModal = (workout: Workout) => {
    setEditingWorkout({ ...workout });
    setModalOpen(true);
  };

  const getDayOfWeekFromDate = (value: string) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleDateString('pt-BR', { weekday: 'long' });
  };

  const saveWorkouts = (nextWorkouts: Workout[]) => {
    setWorkouts(nextWorkouts);
    saveSheetWorkoutsCache({ spreadsheetId, workouts: nextWorkouts, cachedAt: new Date().toISOString() });
  };

  const loadSheet = async () => {
    setLoading(true);
    setError(null);
    try {
      const ws = await fetchWorkoutsFromSheet(spreadsheetId);
      setWorkouts(ws);
    } catch (err: any) {
      console.error('Erro ao carregar planilha', err);
      setError('Não foi possível carregar a planilha. Verifique permissões e ID.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitWorkout = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingWorkout) return;

    const formattedWorkout: Workout = {
      ...editingWorkout,
      title: String(editingWorkout.title || '').trim() || 'Treino',
      description: String(editingWorkout.description || '').trim(),
      duration: String(editingWorkout.duration || '').trim(),
      calories: editingWorkout.calories !== undefined ? editingWorkout.calories : undefined,
      dayOfWeek: getDayOfWeekFromDate(editingWorkout.date),
      exercises: Array.isArray(editingWorkout.exercises)
        ? editingWorkout.exercises
        : String(editingWorkout.exercises || '')
            .split(/\r?\n|;/)
            .map(ex => ex.trim())
            .filter(Boolean)
            .map(name => ({ name })),
    };

    const alreadyExists = workouts.some(w => w.id === formattedWorkout.id);
    if (alreadyExists) {
      saveWorkouts(workouts.map(w => (w.id === formattedWorkout.id ? formattedWorkout : w)));
    } else {
      saveWorkouts([formattedWorkout, ...workouts]);
      try {
        await appendWorkoutToSheet(spreadsheetId, 'Sheet1', [
          formattedWorkout.id,
          formattedWorkout.title,
          formattedWorkout.description,
          formattedWorkout.date,
          formattedWorkout.type,
          formattedWorkout.duration,
          formattedWorkout.calories ?? '',
          formattedWorkout.completed ? 'true' : 'false',
          formattedWorkout.exercises?.map(ex => ex.name).join('; ') || '',
        ]);
      } catch (err) {
        // fallback: keep local cache only
      }
    }

    setModalOpen(false);
    setEditingWorkout(null);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingWorkout(null);
  };

  const updateEditingWorkout = (field: keyof Workout, value: any) => {
    if (!editingWorkout) return;
    setEditingWorkout({ ...editingWorkout, [field]: value });
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Remover este treino?')) return;
    try {
      await deleteWorkoutInSheet(spreadsheetId, 'id', id);
      saveWorkouts(workouts.filter(w => String(w.id) !== String(id)));
    } catch (err) {
      saveWorkouts(workouts.filter(w => String(w.id) !== String(id)));
    }
  };

  return (
    <div className="page-treinos">
      <header className="page-header">
        <h1 className="page-title">Meus Treinos 💪</h1>
        <p className="page-description">Acompanhe sua rotina de exercícios da semana.</p>
      </header>

      <div className="treinos-controls">
        <input
          className="treinos-input"
          value={spreadsheetId}
          onChange={e => setSpreadsheetId(e.target.value)}
          placeholder="ID da planilha ou URL"
        />
        <button className="treinos-button" onClick={loadSheet} disabled={loading}>
          {loading ? 'Carregando...' : 'Carregar Planilha'}
        </button>
        <button className="treinos-button treinos-button--primary" onClick={openAddModal}>
          Adicionar Treino
        </button>
      </div>
      {error && <div className="treinos-error">{error}</div>}

      {modalOpen && editingWorkout && (
        <div className="treinos-modal-backdrop" onClick={closeModal}>
          <div className="treinos-modal" onClick={(event) => event.stopPropagation()}>
            <div className="treinos-modal__header">
              <div>
                <h2>{workouts.some(w => w.id === editingWorkout.id) ? 'Editar Treino' : 'Adicionar Treino'}</h2>
                <p className="treinos-modal__subtitle">Edite todos os campos e salve para atualizar o treino.</p>
              </div>
              <button type="button" className="treinos-modal__close" onClick={closeModal}>×</button>
            </div>
            <form className="treinos-modal__form" onSubmit={handleSubmitWorkout}>
              <label className="treinos-modal__field">
                <span>Título</span>
                <input
                  value={editingWorkout.title}
                  onChange={e => updateEditingWorkout('title', e.target.value)}
                  required
                />
              </label>
              <label className="treinos-modal__field">
                <span>Descrição</span>
                <textarea
                  value={editingWorkout.description}
                  onChange={e => updateEditingWorkout('description', e.target.value)}
                  rows={3}
                />
              </label>
              <div className="treinos-modal__grid">
                <label className="treinos-modal__field">
                  <span>Tipo</span>
                  <select value={editingWorkout.type} onChange={e => updateEditingWorkout('type', e.target.value as Workout['type'])}>
                    <option value="strength">Força</option>
                    <option value="run">Corrida</option>
                    <option value="hiit">Funcional</option>
                    <option value="flexibility">Flexibilidade</option>
                  </select>
                </label>
                <label className="treinos-modal__field">
                  <span>Data</span>
                  <input
                    type="date"
                    value={editingWorkout.date}
                    onChange={e => updateEditingWorkout('date', e.target.value)}
                    required
                  />
                </label>
                <label className="treinos-modal__field">
                  <span>Duração</span>
                  <input
                    value={editingWorkout.duration}
                    onChange={e => updateEditingWorkout('duration', e.target.value)}
                    placeholder="45 min"
                  />
                </label>
                <label className="treinos-modal__field">
                  <span>Calorias</span>
                  <input
                    type="number"
                    value={editingWorkout.calories ?? ''}
                    onChange={e => updateEditingWorkout('calories', e.target.value ? Number(e.target.value) : undefined)}
                    placeholder="kcal"
                  />
                </label>
              </div>
              <label className="treinos-modal__field">
                <span>Exercícios</span>
                <textarea
                  value={editingWorkout.exercises?.map(ex => ex.name).join('\n')}
                  onChange={e => updateEditingWorkout('exercises', e.target.value)}
                  rows={4}
                  placeholder="Supino Reto; Agachamento; Puxada..."
                />
              </label>
              <label className="treinos-modal__field treinos-modal__field--inline">
                <span>Concluído</span>
                <input
                  type="checkbox"
                  checked={editingWorkout.completed}
                  onChange={e => updateEditingWorkout('completed', e.target.checked)}
                />
              </label>
              <div className="treinos-modal__footer">
                <button type="button" className="treinos-button" onClick={closeModal}>Cancelar</button>
                <button type="submit" className="treinos-button treinos-button--primary">Salvar Treino</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
        {workouts.map(workout => (
          <WorkoutCard key={workout.id} workout={workout} variant="highlight" onDelete={handleDelete} onEdit={openEditModal} />
        ))}
      </div>
    </div>
  );
}
