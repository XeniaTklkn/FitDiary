export interface User { id: number; name: string; email: string; role: 'user' | 'admin'; password?: string; }

export interface ExerciseSet { name: string; sets: number; reps: number; weight: number; }

export interface Workout {
  id: number; userId: number; title: string; date: string;
  type: string; duration: number; notes: string; exercises: ExerciseSet[];
}

export interface Metric {
  id: number; userId: number; date: string;
  weight: number; bodyFat: number; pulse: number;
}
