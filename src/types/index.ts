// Emotion types
export type EmotionType = 
  | 'happy'
  | 'sad'
  | 'anxious'
  | 'calm'
  | 'excited'
  | 'frustrated'
  | 'peaceful'
  | 'overwhelmed'
  | 'grateful'
  | 'stressed';

// Mood entry interface
export interface MoodEntry {
  id: string;
  emotion: EmotionType;
  textContent?: string;
  photoUrl?: string;
  voiceNoteUrl?: string;
  tags?: string[];
  entryDate: string; // ISO date string
  createdAt: string; // ISO datetime string
  updatedAt: string; // ISO datetime string
}

// Emotion configuration for UI
export interface EmotionConfig {
  type: EmotionType;
  label: string;
  emoji: string;
  color: string;
  bgColor: string;
}

// Analytics data types
export interface TrendData {
  date: string;
  averageMood: number; // 1-10 scale
  entryCount: number;
}

export interface EmotionCount {
  emotion: EmotionType;
  count: number;
  percentage: number;
}

export interface WordCount {
  word: string;
  count: number;
  weight: number;
}

export interface InsightData {
  totalEntries: number;
  currentStreak: number;
  longestStreak: number;
  mostCommonEmotion: EmotionType;
  averageMoodThisWeek: number;
  averageMoodLastWeek: number;
  moodTrend: 'improving' | 'declining' | 'stable';
}

// App preferences
export interface AppPreferences {
  dailyReminder: boolean;
  reminderTime: string; // HH:MM format
  theme: 'light' | 'dark' | 'auto';
  colorScheme: 'default' | 'warm' | 'cool';
  showStreak: boolean;
  exportFormat: 'json' | 'csv';
}

// Filter and search types
export interface EntryFilters {
  startDate?: string;
  endDate?: string;
  emotions?: EmotionType[];
  searchText?: string;
  tags?: string[];
}

// View modes
export type ViewMode = 'timeline' | 'calendar';
export type DateRange = 'week' | 'month' | 'year' | 'all';

// Form data types
export interface NewEntryFormData {
  emotion: EmotionType | null;
  textContent: string;
  tags: string[];
  photo?: File;
  voiceNote?: Blob;
}

// Navigation types
export interface NavItem {
  path: string;
  label: string;
  icon: string;
}

// Chart data types
export interface ChartDataPoint {
  x: string | number;
  y: number;
  label?: string;
}

export interface ChartConfig {
  type: 'line' | 'pie' | 'bar';
  data: ChartDataPoint[];
  options?: any;
}

// Error types
export interface AppError {
  code: string;
  message: string;
  details?: any;
}

// Loading states
export interface LoadingState {
  isLoading: boolean;
  error?: AppError;
}

// Local storage keys
export const STORAGE_KEYS = {
  MOOD_ENTRIES: 'mood_journal_entries',
  PREFERENCES: 'mood_journal_preferences',
  USER_DATA: 'mood_journal_user_data',
} as const;

// Constants
export const EMOTIONS: EmotionConfig[] = [
  {
    type: 'happy',
    label: 'Happy',
    emoji: '😊',
    color: '#FFE066',
    bgColor: 'bg-emotion-happy',
  },
  {
    type: 'sad',
    label: 'Sad',
    emoji: '😢',
    color: '#87CEEB',
    bgColor: 'bg-emotion-sad',
  },
  {
    type: 'anxious',
    label: 'Anxious',
    emoji: '😰',
    color: '#DDA0DD',
    bgColor: 'bg-emotion-anxious',
  },
  {
    type: 'calm',
    label: 'Calm',
    emoji: '😌',
    color: '#98FB98',
    bgColor: 'bg-emotion-calm',
  },
  {
    type: 'excited',
    label: 'Excited',
    emoji: '🤩',
    color: '#FFA07A',
    bgColor: 'bg-emotion-excited',
  },
  {
    type: 'frustrated',
    label: 'Frustrated',
    emoji: '😤',
    color: '#F08080',
    bgColor: 'bg-emotion-frustrated',
  },
  {
    type: 'peaceful',
    label: 'Peaceful',
    emoji: '🕊️',
    color: '#B0E0E6',
    bgColor: 'bg-emotion-peaceful',
  },
  {
    type: 'overwhelmed',
    label: 'Overwhelmed',
    emoji: '😵‍💫',
    color: '#D3D3D3',
    bgColor: 'bg-emotion-overwhelmed',
  },
  {
    type: 'grateful',
    label: 'Grateful',
    emoji: '🙏',
    color: '#F0E68C',
    bgColor: 'bg-emotion-grateful',
  },
  {
    type: 'stressed',
    label: 'Stressed',
    emoji: '😫',
    color: '#CD853F',
    bgColor: 'bg-emotion-stressed',
  },
];

// Writing prompts
export const WRITING_PROMPTS = [
  "What made you feel this way today?",
  "Describe the moment when you felt this emotion most strongly.",
  "What thoughts were going through your mind?",
  "How did your body feel when you experienced this emotion?",
  "What would you like to remember about today?",
  "What are you grateful for right now?",
  "How would you like to feel tomorrow?",
  "What helped you cope with difficult emotions today?",
  "Describe something beautiful you noticed today.",
  "What lesson did today teach you?",
];