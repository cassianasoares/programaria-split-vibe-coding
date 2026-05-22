import { useState } from 'react';
import type { FormEvent } from 'react';
import { type Workout } from '../../data/data';
import WorkoutCard from '../../components/WorkoutCard';
import { fetchWorkoutsFromSheet, pickSpreadsheet } from '../../services/googleApi';
import { useWorkouts } from '../../contexts/WorkoutsContext';
import { sanitizeWorkout } from '../../utils/sanitizeWorkout';
import './Training.css';

export default function Training() {
  const { workouts, setSpreadsheetId, saveWorkouts } = useWorkouts();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sheetWarnings, setSheetWarnings] = useState<string[]>([]);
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

  const loadSheet = async () => {
    setLoading(true);
    setError(null);
    setSheetWarnings([]);
    try {
      const id = await pickSpreadsheet();
      setSpreadsheetId(id);
      const raw = await fetchWorkoutsFromSheet(id);
      const rows = raw as Record<string, unknown>[];
      const sanitized: Workout[] = [];
      const warnings: string[] = [];
      rows.forEach((row, i) => {
        const result = sanitizeWorkout(row, i);
        sanitized.push(result.workout);
        warnings.push(...result.warnings);
      });
      if (sanitized.length === 0) {
        setError('Nenhum treino válido encontrado na planilha.');
      } else {
        saveWorkouts(sanitized);
      }
      if (warnings.length > 0) setSheetWarnings(warnings);
    } catch (err: any) {
      console.error('Erro ao carregar planilha', err);
      if (err.message !== 'Seleção cancelada') {
        setError('Não foi possível carregar a planilha. Verifique permissões e ID.');
      }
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
    saveWorkouts(workouts.filter(w => String(w.id) !== String(id)));
  };

  return (
    <div className="page-Training">
      <header className="page-header">
        <h1 className="page-title">Meus Training 💪</h1>
        <p className="page-description">Acompanhe sua rotina de exercícios da semana.</p>
      </header>

      <div className="Training-controls">
        <button className="Training-button" onClick={loadSheet} disabled={loading}>
          {loading ? 'Carregando...' : 'Carregar Planilha'}
        </button>
        <button className="Training-button Training-button--primary" onClick={openAddModal}>
          Adicionar Treino
        </button>
      </div>
      {error && <div className="Training-error">{error}</div>}

      {sheetWarnings.length > 0 && (
        <div className="Training-warnings">
          <strong>Atenção — {sheetWarnings.length} aviso(s) encontrado(s):</strong>
          <ul>
            {sheetWarnings.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </div>
      )}

      {modalOpen && editingWorkout && (
        <div className="Training-modal-backdrop" onClick={closeModal}>
          <div className="Training-modal" onClick={(event) => event.stopPropagation()}>
            <div className="Training-modal__header">
              <div>
                <h2>{workouts.some(w => w.id === editingWorkout.id) ? 'Editar Treino' : 'Adicionar Treino'}</h2>
                <p className="Training-modal__subtitle">Edite todos os campos e salve para atualizar o treino.</p>
              </div>
              <button type="button" className="Training-modal__close" onClick={closeModal}>×</button>
            </div>
            <form className="Training-modal__form" onSubmit={handleSubmitWorkout}>
              <label className="Training-modal__field">
                <span>Título</span>
                <input
                  value={editingWorkout.title}
                  onChange={e => updateEditingWorkout('title', e.target.value)}
                  required
                />
              </label>
              <label className="Training-modal__field">
                <span>Descrição</span>
                <textarea
                  value={editingWorkout.description}
                  onChange={e => updateEditingWorkout('description', e.target.value)}
                  rows={3}
                />
              </label>
              <div className="Training-modal__grid">
                <label className="Training-modal__field">
                  <span>Tipo</span>
                  <select value={editingWorkout.type} onChange={e => updateEditingWorkout('type', e.target.value as Workout['type'])}>
                    <option value="strength">Força</option>
                    <option value="run">Corrida</option>
                    <option value="hiit">Funcional</option>
                    <option value="flexibility">Flexibilidade</option>
                  </select>
                </label>
                <label className="Training-modal__field">
                  <span>Data</span>
                  <input
                    type="date"
                    value={editingWorkout.date}
                    onChange={e => updateEditingWorkout('date', e.target.value)}
                    required
                  />
                </label>
                <label className="Training-modal__field">
                  <span>Duração</span>
                  <input
                    value={editingWorkout.duration}
                    onChange={e => updateEditingWorkout('duration', e.target.value)}
                    placeholder="45 min"
                  />
                </label>
                <label className="Training-modal__field">
                  <span>Calorias</span>
                  <input
                    type="number"
                    value={editingWorkout.calories ?? ''}
                    onChange={e => updateEditingWorkout('calories', e.target.value ? Number(e.target.value) : undefined)}
                    placeholder="kcal"
                  />
                </label>
              </div>
              <label className="Training-modal__field">
                <span>Exercícios</span>
                <textarea
                  value={editingWorkout.exercises?.map(ex => ex.name).join('\n')}
                  onChange={e => updateEditingWorkout('exercises', e.target.value)}
                  rows={4}
                  placeholder="Supino Reto; Agachamento; Puxada..."
                />
              </label>
              <label className="Training-modal__field Training-modal__field--inline">
                <span>Concluído</span>
                <input
                  type="checkbox"
                  checked={editingWorkout.completed}
                  onChange={e => updateEditingWorkout('completed', e.target.checked)}
                />
              </label>
              <div className="Training-modal__footer">
                <button type="button" className="Training-button" onClick={closeModal}>Cancelar</button>
                <button type="submit" className="Training-button Training-button--primary">Salvar Treino</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="Training-grid">
        {workouts.map(workout => (
          <WorkoutCard key={workout.id} workout={workout} variant={workout.exercises?.length ? "highlight" : "default"} onDelete={handleDelete} onEdit={openEditModal} />
        ))}
      </div>
    </div>
  );
}
