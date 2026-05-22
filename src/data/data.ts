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

export interface Appointment {
  id: string;
  title: string;
  date: string;
  time: string;
  duration: string;
  type: 'meeting' | 'personal' | 'health';
}

