export interface Workout {
  id: string;
  title: string;
  description: string;
  duration?: string;
  calories?: number;
  type: 'strength' | 'run' | 'flexibility' | 'hiit';
  exercises?: Exercise[];
  completed: boolean;
  date: string;
  dayOfWeek: string;
}

export interface Exercise {
  name: string;
  sets?: number;
  reps?: number;
  duration?: string;
  weight?: string;
}

export interface Email {
  id: string;
  from: string;
  fromAvatar: string;
  subject: string;
  preview: string;
  date: string;
  time: string;
  read: boolean;
  category: 'work' | 'personal' | 'newsletter' | 'social';
}

export interface UserProfile {
  name: string;
  email: string;
  avatar: string;
  role: string;
  location: string;
  phone: string;
  bio: string;
  joinDate: string;
  stats: {
    workoutsThisMonth: number;
    totalWorkouts: number;
    avgCalories: number;
    streak: number;
  };
  goals: {
    label: string;
    current: number;
    target: number;
  }[];
}

export interface WeeklyEmailStats {
  day: string;
  count: number;
}

export interface Appointment {
  id: string;
  title: string;
  date: string;
  time: string;
  duration: string;
  type: 'meeting' | 'personal' | 'health';
}


// ─── Today's Workout ────────────────────────────────────────────
export const todayWorkout: Workout = {
  id: 'w-today',
  title: 'Treino de Força — Superior',
  description: 'Foco em peito, ombro e tríceps com carga progressiva',
  duration: '55 min',
  calories: 420,
  type: 'strength',
  completed: false,
  date: '2026-05-18',
  dayOfWeek: 'Segunda-feira',
  exercises: [
    { name: 'Supino Reto', sets: 4, reps: 10, weight: '60kg' },
    { name: 'Supino Inclinado', sets: 3, reps: 12, weight: '50kg' },
    { name: 'Desenvolvimento Militar', sets: 4, reps: 10, weight: '30kg' },
    { name: 'Elevação Lateral', sets: 3, reps: 15, weight: '12kg' },
    { name: 'Tríceps Corda', sets: 3, reps: 15, weight: '25kg' },
    { name: 'Tríceps Francês', sets: 3, reps: 12, weight: '20kg' },
  ],
};

// ─── Weekly Workouts ────────────────────────────────────────────
export const weeklyWorkouts: Workout[] = [
  {
    id: 'w-1',
    title: 'Treino de Força — Inferior',
    description: 'Foco em quadríceps, glúteos e panturrilha',
    duration: '50 min',
    calories: 450,
    type: 'strength',
    completed: true,
    date: '2026-05-12',
    dayOfWeek: 'Terça-feira',
    exercises: [
      { name: 'Agachamento Livre', sets: 4, reps: 10, weight: '80kg' },
      { name: 'Leg Press 45°', sets: 4, reps: 12, weight: '200kg' },
      { name: 'Cadeira Extensora', sets: 3, reps: 15, weight: '50kg' },
      { name: 'Stiff', sets: 3, reps: 12, weight: '40kg' },
      { name: 'Panturrilha no Smith', sets: 4, reps: 20, weight: '60kg' },
    ],
  },
  {
    id: 'w-2',
    title: 'HIIT — Cardio Intenso',
    description: 'Treino intervalado de alta intensidade',
    duration: '30 min',
    calories: 380,
    type: 'hiit',
    completed: true,
    date: '2026-05-13',
    dayOfWeek: 'Quarta-feira',
    exercises: [
      { name: 'Burpees', sets: 4, reps: 15 },
      { name: 'Mountain Climbers', duration: '45s' },
      { name: 'Jump Squats', sets: 4, reps: 20 },
      { name: 'Sprint na Esteira', duration: '30s x 8' },
    ],
  },
  {
    id: 'w-3',
    title: 'Treino de Força — Costas & Bíceps',
    description: 'Foco em dorsais e bíceps com volume moderado',
    duration: '50 min',
    calories: 400,
    type: 'strength',
    completed: true,
    date: '2026-05-14',
    dayOfWeek: 'Quinta-feira',
    exercises: [
      { name: 'Puxada Frontal', sets: 4, reps: 10, weight: '60kg' },
      { name: 'Remada Curvada', sets: 4, reps: 10, weight: '50kg' },
      { name: 'Remada Unilateral', sets: 3, reps: 12, weight: '25kg' },
      { name: 'Rosca Direta', sets: 3, reps: 12, weight: '20kg' },
      { name: 'Rosca Martelo', sets: 3, reps: 12, weight: '16kg' },
    ],
  },
  {
    id: 'w-4',
    title: 'Yoga & Mobilidade',
    description: 'Sessão de alongamento e flexibilidade',
    duration: '40 min',
    calories: 180,
    type: 'flexibility',
    completed: true,
    date: '2026-05-15',
    dayOfWeek: 'Sexta-feira',
    exercises: [
      { name: 'Saudação ao Sol', duration: '10 min' },
      { name: 'Warrior Poses', duration: '8 min' },
      { name: 'Alongamento de Quadril', duration: '10 min' },
      { name: 'Relaxamento Final', duration: '12 min' },
    ],
  },
  {
    id: 'w-5',
    title: 'Corrida ao Ar Livre',
    description: 'Corrida leve no parque com intervalos',
    duration: '45 min',
    calories: 350,
    type: 'run',
    completed: true,
    date: '2026-05-17',
    dayOfWeek: 'Sábado',
    exercises: [
      { name: 'Aquecimento caminhada', duration: '5 min' },
      { name: 'Corrida moderada', duration: '20 min' },
      { name: 'Intervalado rápido', duration: '10 min' },
      { name: 'Desaquecimento', duration: '10 min' },
    ],
  },
  todayWorkout,
];




