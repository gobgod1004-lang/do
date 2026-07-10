export interface UserProfile {
  name: string;
  type: "할머니" | "할아버지" | "어르신";
  emergencyName: string;
  emergencyPhone: string;
  hasSetup: boolean;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model" | "system";
  text: string;
  timestamp: string;
}

export interface HealthChecklist {
  medicationMorning: boolean;
  medicationNoon: boolean;
  medicationEvening: boolean;
  waterIntake: number; // Max 8
  walkedToday: boolean;
  stretching: boolean;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  hint: string;
}

export interface TrotSong {
  id: number;
  title: string;
  artist: string;
  releaseYear: string;
  lyrics: string[];
  vibe: string;
}
