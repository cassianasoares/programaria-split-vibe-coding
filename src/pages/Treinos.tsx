import { weeklyWorkouts } from '../data/mockData';
import WorkoutCard from '../components/WorkoutCard';

export default function Treinos() {
  return (
    <div className="page-treinos">
      <header className="page-header">
        <h1 className="page-title">Meus Treinos 💪</h1>
        <p className="page-description">Acompanhe sua rotina de exercícios da semana.</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
        {weeklyWorkouts.map(workout => (
          <WorkoutCard key={workout.id} workout={workout} variant="highlight" />
        ))}
      </div>
    </div>
  );
}
