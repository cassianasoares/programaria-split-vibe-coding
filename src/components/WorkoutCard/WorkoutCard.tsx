import { useState } from 'react';
import { Clock, Flame, Dumbbell, Zap, Wind, Heart, ChevronDown, ChevronUp, Trash2, Edit3 } from 'lucide-react';
import type { Workout } from '../../data/mockData';
import './WorkoutCard.css';

interface WorkoutCardProps {
  workout: Workout;
  variant?: 'highlight' | 'default';
  onDelete?: (id: string) => void;
  onEdit?: (workout: Workout) => void;
}

const typeConfig = {
  strength: { icon: Dumbbell, label: 'Força', color: '#6c5ce7' },
  run:       { icon: Heart,   label: 'Corrida', color: '#00cec9' },
  hiit:      { icon: Zap,     label: 'Funcional', color: '#ff6b35' },
  flexibility: { icon: Wind,  label: 'Flexibilidade', color: '#55efc4' },
};

export default function WorkoutCard({ workout, variant = 'default', onDelete, onEdit }: WorkoutCardProps) {
  const [showExercises, setShowExercises] = useState(false);
  const exercises = workout.exercises ?? [];
  const config = typeConfig[workout.type];
  const Icon = config.icon;

  const isToday = (() => {
    if (!workout.date) return false;
    const parsed = new Date(workout.date);
    if (Number.isNaN(parsed.getTime())) return false;
    return parsed.toISOString().split('T')[0] === new Date().toISOString().split('T')[0];
  })();

  return (
    <article
      className={`workout-card workout-card--${variant} ${workout.completed ? 'workout-card--completed' : ''}`}
      id={`workout-${workout.id}`}
    >

      <div className="workout-card__top">
        

        <div className="workout-card__header">
          <div className="workout-card__badge__type">
          <div className="workout-card__type" style={{ '--type-color': config.color } as React.CSSProperties}>
            <Icon size={variant === 'highlight' ? 22 : 18} />
            <span>{config.label}</span>

          </div>

                 {isToday && (
            <div className="workout-card__badge">
              <Zap size={14} />
              Treino do Dia
            </div>
          )}
          </div>
          
          <div className="workout-card__actions">
            {onEdit && (
              <button
                type="button"
                className="workout-card__icon-btn"
                title="Editar treino"
                onClick={() => onEdit(workout)}
              >
                <Edit3 size={16} />
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                className="workout-card__icon-btn"
                title="Remover treino"
                onClick={() => onDelete(workout.id)}
              >
                <Trash2 size={16} />
              </button>
            )}

          </div>
        </div>

          {workout.completed && (
            <span className="workout-card__status">✓ Concluído</span>
          )}
          {!workout.completed && variant === 'highlight' && (
            <span className="workout-card__status workout-card__status--pending">Pendente</span>
          )}
      </div>

      <div className="workout-card__body">
     
        <h3 className="workout-card__title">{workout.title}</h3>
        <p className="workout-card__description">{workout.description}</p>

        <div className="workout-card__meta">
          {workout.duration && (
            <div className="workout-card__meta-item">
              <Clock size={15} />
              <span>{workout.duration}</span>
            </div>
          )}
          {workout.calories !== undefined && workout.calories !== null && (
            <div className="workout-card__meta-item">
              <Flame size={15} />
              <span>{workout.calories} kcal</span>
            </div>
          )}
          {exercises.length > 0 && (
            <div className="workout-card__meta-item">
              <Dumbbell size={15} />
              <span>{exercises.length} exercícios</span>
            </div>
          )}
        </div>
      </div>

      <div className="workout-card__bottom">
      {variant === 'highlight' && exercises.length > 0 && (
        <div>
          <button
            className="workout-card__exercises-toggle"
            onClick={() => setShowExercises(!showExercises)}
          >
            <h4 className="workout-card__exercises-title">Exercícios</h4>
            {showExercises ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </button>

          {showExercises && (
            <ul className="workout-card__exercises-list">
              {exercises.map((ex, i) => (
                <li key={i} className="workout-card__exercise-item">
                  <span className="workout-card__exercise-index">{String(i + 1).padStart(2, '0')}</span>
                  <span className="workout-card__exercise-name">{ex.name}</span>
                  <span className="workout-card__exercise-detail">
                    {ex.sets && ex.reps
                      ? `${ex.sets}×${ex.reps}${ex.weight ? ` • ${ex.weight}` : ''}`
                      : ex.duration}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
  
        )}
        
          {variant === 'default' && (
          <div className="workout-card__day-label">{workout.dayOfWeek}</div>
        )}
        </div>
    </article>
  );
}
