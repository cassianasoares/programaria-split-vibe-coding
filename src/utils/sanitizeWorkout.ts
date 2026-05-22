import type { Workout, Exercise } from '../data/data';

// ─── Constants ───────────────────────────────────────────────────────────────

const VALID_TYPES = ['strength', 'run', 'flexibility', 'hiit'] as const;
type WorkoutType = typeof VALID_TYPES[number];

const MAX_TITLE_LENGTH = 100;
const MAX_DESCRIPTION_LENGTH = 500;
const MAX_DURATION_LENGTH = 20;
const MAX_CALORIES = 5000;
const MAX_EXERCISES = 50;
const MAX_EXERCISE_NAME_LENGTH = 100;

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Strips any character that isn't a letter, digit, space or common punctuation. */
function stripDangerousChars(value: string): string {
  // Keeps: letters (including accented), digits, spaces, and: . , - _ ( ) / : '
  return value.replace(/[^a-zA-ZÀ-ÿ0-9\s.,\-_()/:']/g, '').trim();
}

/** Returns true if the string matches ISO date format yyyy-mm-dd and is a real date. */
function isValidISODate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return !Number.isNaN(date.getTime());
}

/** Derives the Portuguese weekday name from an ISO date string. */
function deriveDayOfWeek(date: string): string {
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toLocaleDateString('pt-BR', { weekday: 'long' });
}

/** Coerces a raw value to a valid WorkoutType, defaulting to 'strength'. */
function sanitizeType(raw: unknown): WorkoutType {
  const value = String(raw ?? '').trim().toLowerCase();
  return (VALID_TYPES as readonly string[]).includes(value)
    ? (value as WorkoutType)
    : 'strength';
}

/** Parses calories: must be a positive integer up to MAX_CALORIES. */
function sanitizeCalories(raw: unknown): number | undefined {
  if (raw === undefined || raw === null || String(raw).trim() === '') return undefined;
  const parsed = Math.round(Number(raw));
  if (!Number.isFinite(parsed) || parsed < 0) return undefined;
  return Math.min(parsed, MAX_CALORIES);
}

/** Parses and sanitizes a single exercise entry. */
function sanitizeExercise(raw: unknown): Exercise | null {
  if (typeof raw === 'string') {
    const name = stripDangerousChars(raw).slice(0, MAX_EXERCISE_NAME_LENGTH);
    return name ? { name } : null;
  }

  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>;
    const name = stripDangerousChars(String(obj.name ?? '')).slice(0, MAX_EXERCISE_NAME_LENGTH);
    if (!name) return null;

    const exercise: Exercise = { name };

    const sets = Number(obj.sets);
    if (Number.isFinite(sets) && sets > 0) exercise.sets = Math.min(Math.round(sets), 99);

    const reps = Number(obj.reps);
    if (Number.isFinite(reps) && reps > 0) exercise.reps = Math.min(Math.round(reps), 999);

    if (obj.duration) {
      exercise.duration = stripDangerousChars(String(obj.duration)).slice(0, 20);
    }
    if (obj.weight) {
      exercise.weight = stripDangerousChars(String(obj.weight)).slice(0, 20);
    }

    return exercise;
  }

  return null;
}

/** Parses exercises from whatever shape the sheet returns. */
function sanitizeExercises(raw: unknown): Exercise[] {
  let items: unknown[] = [];

  if (Array.isArray(raw)) {
    items = raw;
  } else if (typeof raw === 'string' && raw.trim()) {
    // Try JSON first, then fall back to newline/semicolon delimited text
    try {
      const parsed = JSON.parse(raw);
      items = Array.isArray(parsed) ? parsed : [parsed];
    } catch {
      items = raw.split(/\r?\n|;/).map(s => s.trim()).filter(Boolean);
    }
  }

  return items
    .map(sanitizeExercise)
    .filter((ex): ex is Exercise => ex !== null)
    .slice(0, MAX_EXERCISES);
}

// ─── Main export ─────────────────────────────────────────────────────────────

export interface SanitizeResult {
  workout: Workout;
  warnings: string[];
}

/**
 * sanitizeWorkout
 *
 * Validates and normalises a raw object coming from a Google Sheet row
 * (or from the manual creation form) into a well-typed Workout.
 *
 * Returns the sanitised workout plus an array of human-readable warnings
 * for any field that was coerced or defaulted, so callers can surface them
 * in the UI if needed.
 */
export function sanitizeWorkout(raw: Record<string, unknown>, index?: number): SanitizeResult {
  const warnings: string[] = [];
  const rowLabel = index !== undefined ? `Linha ${index + 2}` : 'Treino';

  // ── id ──────────────────────────────────────────────────────────────────────
  const rawId = String(raw.id ?? '').trim();
  const id = rawId || `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  if (!rawId) warnings.push(`${rowLabel}: ID ausente — gerado automaticamente.`);

  // ── title ───────────────────────────────────────────────────────────────────
  const rawTitle = stripDangerousChars(String(raw.title ?? '')).slice(0, MAX_TITLE_LENGTH);
  const title = rawTitle || 'Treino sem título';
  if (!rawTitle) warnings.push(`${rowLabel}: Título ausente — usando "${title}".`);

  // ── description ─────────────────────────────────────────────────────────────
  const description = stripDangerousChars(String(raw.description ?? '')).slice(0, MAX_DESCRIPTION_LENGTH);

  // ── type ────────────────────────────────────────────────────────────────────
  const type = sanitizeType(raw.type);
  if (String(raw.type ?? '').trim() && type === 'strength' &&
      !VALID_TYPES.includes(String(raw.type).trim().toLowerCase() as WorkoutType)) {
    warnings.push(`${rowLabel}: Tipo "${raw.type}" desconhecido — usando "strength".`);
  }

  // ── date ────────────────────────────────────────────────────────────────────
  const rawDate = String(raw.date ?? '').trim();
  const date = isValidISODate(rawDate) ? rawDate : '';
  if (rawDate && !date) {
    warnings.push(`${rowLabel}: Data "${rawDate}" inválida — campo deixado em branco.`);
  }

  // ── dayOfWeek ───────────────────────────────────────────────────────────────
  const dayOfWeek = String(raw.dayOfWeek ?? '').trim() || deriveDayOfWeek(date);

  // ── duration ────────────────────────────────────────────────────────────────
  const duration = stripDangerousChars(String(raw.duration ?? '')).slice(0, MAX_DURATION_LENGTH);

  // ── calories ────────────────────────────────────────────────────────────────
  const calories = sanitizeCalories(raw.calories);
  if (raw.calories !== undefined && raw.calories !== null && calories === undefined) {
    warnings.push(`${rowLabel}: Calorias "${raw.calories}" inválidas — campo ignorado.`);
  }

  // ── completed ───────────────────────────────────────────────────────────────
  const rawCompleted = raw.completed;
  const completed = typeof rawCompleted === 'boolean'
    ? rawCompleted
    : /^(true|yes|sim|1)$/i.test(String(rawCompleted ?? '').trim());

  // ── exercises ───────────────────────────────────────────────────────────────
  const exercises = sanitizeExercises(raw.exercises);

  const workout: Workout = {
    id,
    title,
    description,
    type,
    date,
    dayOfWeek,
    duration,
    calories,
    completed,
    exercises,
  };

  return { workout, warnings };
}

/**
 * sanitizeWorkouts
 *
 * Convenience wrapper that sanitises an array of raw sheet rows.
 * Skips rows that are entirely empty.
 * Returns the cleaned workouts and a flat list of all warnings.
 */
export function sanitizeWorkouts(rows: Record<string, unknown>[]): SanitizeResult & { workouts: Workout[] } {
  const workouts: Workout[] = [];
  console.log('Sanitizing workouts from sheet data:', rows);
  const allWarnings: string[] = [];

  rows.forEach((row, i) => {
    // Skip rows where every value is empty/undefined
    const hasContent = Object.values(row).some(v => v !== undefined && v !== null && String(v).trim() !== '');
    if (!hasContent) return;

    const { workout, warnings } = sanitizeWorkout(row, i);
    console.log(`Sanitised workout for row ${i + 2}:`, workout, 'Warnings:', warnings);
    workouts.push(workout);
    allWarnings.push(...warnings);
  });

  return { workouts, workout: workouts[0], warnings: allWarnings };
}
