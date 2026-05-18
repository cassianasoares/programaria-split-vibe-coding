export interface Workout {
  id: string;
  title: string;
  description: string;
  duration: string;
  calories: number;
  type: 'strength' | 'cardio' | 'flexibility' | 'hiit';
  exercises: Exercise[];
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

// ─── User Profile ───────────────────────────────────────────────
export const userProfile: UserProfile = {
  name: 'Kacia S.',
  email: 'kacia.s@email.com',
  avatar: '',
  role: 'Desenvolvedora Full Stack',
  location: 'São Paulo, Brasil',
  phone: '+55 (11) 99999-9999',
  bio: 'Apaixonada por tecnologia e fitness. Sempre buscando evolução pessoal e profissional.',
  joinDate: '2025-01-15',
  stats: {
    workoutsThisMonth: 18,
    totalWorkouts: 142,
    avgCalories: 380,
    streak: 12,
  },
  goals: [
    { label: 'Treinos na semana', current: 4, target: 5 },
    { label: 'Calorias queimadas', current: 1520, target: 2000 },
    { label: 'Minutos de exercício', current: 240, target: 300 },
    { label: 'Litros de água', current: 2.5, target: 3 },
  ],
};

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
    type: 'cardio',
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

// ─── Emails ─────────────────────────────────────────────────────
export const todayEmails: Email[] = [
  {
    id: 'e-1',
    from: 'Maria Oliveira',
    fromAvatar: 'MO',
    subject: 'Reunião de Sprint — Planning Q3',
    preview: 'Oi Kacia! Segue a pauta da próxima reunião de planning que acontecerá amanhã às 10h...',
    date: '2026-05-18',
    time: '09:15',
    read: false,
    category: 'work',
  },
  {
    id: 'e-2',
    from: 'GitHub',
    fromAvatar: 'GH',
    subject: '[PR #342] Review requested: Refactor auth module',
    preview: 'You were requested as a reviewer on pull request #342 in org/dashboard-api...',
    date: '2026-05-18',
    time: '08:42',
    read: false,
    category: 'work',
  },
  {
    id: 'e-3',
    from: 'Smart Fit',
    fromAvatar: 'SF',
    subject: 'Seu resumo semanal de treinos 💪',
    preview: 'Parabéns! Você completou 5 treinos esta semana. Continue assim para atingir sua meta...',
    date: '2026-05-18',
    time: '07:30',
    read: true,
    category: 'newsletter',
  },
  {
    id: 'e-4',
    from: 'Carlos Santos',
    fromAvatar: 'CS',
    subject: 'Vamos almoçar hoje?',
    preview: 'E aí Kacia, tudo bem? Queria saber se você topa almoçar hoje lá no restaurante novo...',
    date: '2026-05-18',
    time: '10:05',
    read: false,
    category: 'personal',
  },
  {
    id: 'e-5',
    from: 'Vercel',
    fromAvatar: 'VL',
    subject: 'Deploy successful: dashboard-personal',
    preview: 'Your latest deployment to production was successful. Build time: 23s...',
    date: '2026-05-18',
    time: '06:58',
    read: true,
    category: 'work',
  },
];

// ─── Weekly Email Stats ─────────────────────────────────────────
export const weeklyEmailStats: WeeklyEmailStats[] = [
  { day: 'Seg', count: 12 },
  { day: 'Ter', count: 18 },
  { day: 'Qua', count: 8 },
  { day: 'Qui', count: 22 },
  { day: 'Sex', count: 15 },
  { day: 'Sáb', count: 5 },
  { day: 'Dom', count: 3 },
];

export const totalWeeklyEmails = weeklyEmailStats.reduce((sum, d) => sum + d.count, 0);

// ─── Appointments ───────────────────────────────────────────────
export const upcomingAppointments: Appointment[] = [
  {
    id: 'a-1',
    title: 'Daily Sync - Equipe',
    date: '2026-05-18', // Today
    time: '10:00',
    duration: '30 min',
    type: 'meeting',
  },
  {
    id: 'a-2',
    title: 'Almoço com Carlos',
    date: '2026-05-18', // Today
    time: '12:30',
    duration: '1h 30m',
    type: 'personal',
  },
  {
    id: 'a-3',
    title: 'Planning Q3',
    date: '2026-05-19', // Tomorrow
    time: '10:00',
    duration: '2h',
    type: 'meeting',
  },
  {
    id: 'a-4',
    title: 'Nutricionista',
    date: '2026-05-20',
    time: '16:00',
    duration: '1h',
    type: 'health',
  },
];
