import { Clock, Flame, Dumbbell, Zap, Wind, Heart } from 'lucide-react';
import type { Workout } from '../../data/mockData';
import './WorkoutCard.css';

interface WorkoutCardProps {
  workout: Workout;
  variant?: 'highlight' | 'default';
}

const typeConfig = {
  strength: { icon: Dumbbell, label: 'Força', color: '#6c5ce7' },
  cardio: { icon: Heart, label: 'Cardio', color: '#00cec9' },
  hiit: { icon: Zap, label: 'HIIT', color: '#ff6b35' },
  flexibility: { icon: Wind, label: 'Flexibilidade', color: '#55efc4' },
};

export default function WorkoutCard({ workout, variant = 'default' }: WorkoutCardProps) {
  const config = typeConfig[workout.type];
  const Icon = config.icon;

  return (
    <article
      className={`workout-card workout-card--${variant} ${workout.completed ? 'workout-card--completed' : ''}`}
      id={`workout-${workout.id}`}
    >
      {variant === 'highlight' && (
        <div className="workout-card__badge">
          <Zap size={14} />
          Treino do Dia
        </div>
      )}

      <div className="workout-card__header">
        <div className="workout-card__type" style={{ '--type-color': config.color } as React.CSSProperties}>
          <Icon size={variant === 'highlight' ? 22 : 18} />
          <span>{config.label}</span>
        </div>
        {workout.completed && (
          <span className="workout-card__status">✓ Concluído</span>
        )}
        {!workout.completed && variant === 'highlight' && (
          <span className="workout-card__status workout-card__status--pending">Pendente</span>
        )}
      </div>

      <h3 className="workout-card__title">{workout.title}</h3>
      <p className="workout-card__description">{workout.description}</p>

      <div className="workout-card__meta">
        <div className="workout-card__meta-item">
          <Clock size={15} />
          <span>{workout.duration}</span>
        </div>
        <div className="workout-card__meta-item">
          <Flame size={15} />
          <span>{workout.calories} kcal</span>
        </div>
        <div className="workout-card__meta-item">
          <Dumbbell size={15} />
          <span>{workout.exercises.length} exercícios</span>
        </div>
      </div>

      {variant === 'highlight' && (
        <div className="workout-card__exercises">
          <h4 className="workout-card__exercises-title">Exercícios</h4>
          <ul className="workout-card__exercises-list">
            {workout.exercises.map((ex, i) => (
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
        </div>
      )}

      {variant === 'default' && (
        <div className="workout-card__day-label">{workout.dayOfWeek}</div>
      )}
    </article>
  );
}
