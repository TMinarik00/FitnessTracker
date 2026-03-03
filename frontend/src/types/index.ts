// frontend/src/types/index.ts
export interface User {
  id: string;
  email: string;
  name?: string;
  profile?: Profile;
}

export interface Profile {
  id: string;
  age: number;
  height: number;
  weight: number;
  gender: string;
  fitnessGoal: 'cutting' | 'bulking' | 'maintaining';
  trainingType: 'gym' | 'calisthenics' | 'home';
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'very_active';
  experienceLevel: 'beginner' | 'intermediate' | 'advanced';
}

export interface Exercise {
  id: string;
  name: string;
  muscleGroup: string;
  equipment: string;
  description?: string;
}

export interface Training {
  id: string;
  name: string;
  type: string;
  description?: string;
  exercises: ExerciseInTraining[];
}

export interface ExerciseInTraining {
  id: string;
  exerciseId: string;
  exercise: Exercise;
  sets: number;
  reps: number;
  weight?: number;
  notes?: string;
  order: number;
}

export interface TrainingLog {
  id: string;
  trainingId: string;
  training: Training;
  completedAt: string;
  notes?: string;
  duration?: number;
  exercises: any;
}

export interface Meal {
  id: string;
  name: string;
  calories: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  photoUrl?: string;
  eatenAt: string;
  notes?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
  message: string;
}