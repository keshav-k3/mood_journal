export interface EmotionConfig {
  type: string;
  label: string;
  emoji: string;
  color: string;
  bgColor: string;
}

export const STORAGE_KEYS: {
  MOOD_ENTRIES: string;
  APP_PREFERENCES: string;
  USER_SETTINGS: string;
};

export const EMOTIONS: EmotionConfig[];
export const WRITING_PROMPTS: string[];