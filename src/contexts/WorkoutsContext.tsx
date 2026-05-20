import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { weeklyWorkouts, type Workout } from '../data/mockData';
import { loadSheetWorkoutsCache, saveSheetWorkoutsCache } from '../services/googleApi';

interface WorkoutsContextType {
  workouts: Workout[];
  setWorkouts: (workouts: Workout[]) => void;
  todayWorkout: Workout | null;
  spreadsheetId: string;
  setSpreadsheetId: (id: string) => void;
  saveWorkouts: (nextWorkouts: Workout[]) => void;
}

const WorkoutsContext = createContext<WorkoutsContextType>({
  workouts: [],
  setWorkouts: () => {},
  todayWorkout: null,
  spreadsheetId: '',
  setSpreadsheetId: () => {},
  saveWorkouts: () => {},
});

const DEFAULT_SPREADSHEET_ID = '1JKEWdaBsYtKiv6bVdPCNa5TbXm69N_WSi9E9nZAtxW0';

const getTodayWorkout = (workouts: Workout[]): Workout | null => {
  const today = new Date().toISOString().slice(0, 10);
  return workouts.find(w => w.date === today) ?? null;
};

export function WorkoutsProvider({ children }: { children: ReactNode }) {
  const [spreadsheetId, setSpreadsheetId] = useState(DEFAULT_SPREADSHEET_ID);
  const [workouts, setWorkoutsState] = useState<Workout[]>(() => {
    const cached = loadSheetWorkoutsCache();
    if (cached && Array.isArray(cached.workouts)) return cached.workouts as Workout[];
    return weeklyWorkouts;
  });

  const saveWorkouts = (nextWorkouts: Workout[]) => {
    setWorkoutsState(nextWorkouts);
    saveSheetWorkoutsCache({ spreadsheetId, workouts: nextWorkouts, cachedAt: new Date().toISOString() });
  };

  const todayWorkout = getTodayWorkout(workouts);

  return (
    <WorkoutsContext.Provider
      value={{
        workouts,
        setWorkouts: setWorkoutsState,
        todayWorkout,
        spreadsheetId,
        setSpreadsheetId,
        saveWorkouts,
      }}
    >
      {children}
    </WorkoutsContext.Provider>
  );
}

export function useWorkouts() {
  return useContext(WorkoutsContext);
}
