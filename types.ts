
export interface NutrientInfo {
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  sugar: number; // Added for Diabetes tracking (g)
  sodium: number; // Added for Hypertension tracking (mg)
}

export interface FoodItem extends NutrientInfo {
  name: string;
  portionEstimate?: string;
  healthTip?: string;
}

export interface ExerciseItem {
  name: string;
  calories: number;
  durationMinutes: number;
  intensity?: string;
}

export interface MealRecord {
  id: string;
  timestamp: number;
  description: string; // User input or "Image Upload"
  items: FoodItem[];
  imageUrl?: string; // Optional base64 or URL
  aiAdvice?: string; // New field for AI optimization advice
}

export interface ExerciseRecord {
  id: string;
  timestamp: number;
  description: string;
  items: ExerciseItem[];
}

export interface DaySummary extends NutrientInfo {
  date: string;
}

export interface UserProfile {
  weight: number; // kg
  calorieGoal: number; // kcal
  proteinGoal: number; // g
  fatGoal: number; // g
  carbsGoal: number; // g
  conditions: string[]; // ['diabetes', 'hypertension']
  sugarLimit?: number; // g
  sodiumLimit?: number; // mg
}

export enum AnalysisStatus {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}
