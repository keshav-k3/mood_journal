/**
 * @typedef {Object} EmotionConfig
 * @property {string} type
 * @property {string} label
 * @property {string} emoji
 * @property {string} color
 * @property {string} bgColor
 */

// Storage keys for localStorage
export const STORAGE_KEYS = {
  MOOD_ENTRIES: 'mood_entries',
  APP_PREFERENCES: 'app_preferences',
  USER_SETTINGS: 'user_settings'
};

// Emotion configurations
/** @type {EmotionConfig[]} */
export const EMOTIONS = [
  {
    type: 'happy',
    label: 'Happy',
    emoji: '😊',
    color: '#10B981',
    bgColor: '#ECFDF5'
  },
  {
    type: 'sad',
    label: 'Sad',
    emoji: '😢',
    color: '#3B82F6',
    bgColor: '#EFF6FF'
  },
  {
    type: 'anxious',
    label: 'Anxious',
    emoji: '😰',
    color: '#F59E0B',
    bgColor: '#FFFBEB'
  },
  {
    type: 'calm',
    label: 'Calm',
    emoji: '😌',
    color: '#8B5CF6',
    bgColor: '#F3E8FF'
  },
  {
    type: 'excited',
    label: 'Excited',
    emoji: '🤩',
    color: '#EF4444',
    bgColor: '#FEF2F2'
  },
  {
    type: 'frustrated',
    label: 'Frustrated',
    emoji: '😤',
    color: '#DC2626',
    bgColor: '#FEF2F2'
  },
  {
    type: 'peaceful',
    label: 'Peaceful',
    emoji: '☮️',
    color: '#059669',
    bgColor: '#ECFDF5'
  },
  {
    type: 'overwhelmed',
    label: 'Overwhelmed',
    emoji: '😵‍💫',
    color: '#7C2D12',
    bgColor: '#FEF7ED'
  },
  {
    type: 'grateful',
    label: 'Grateful',
    emoji: '🙏',
    color: '#BE185D',
    bgColor: '#FDF2F8'
  },
  {
    type: 'stressed',
    label: 'Stressed',
    emoji: '😫',
    color: '#B91C1C',
    bgColor: '#FEF2F2'
  }
];

// Writing prompts for journal entries
/** @type {string[]} */
export const WRITING_PROMPTS = [
  "What made you feel this way today?",
  "Describe a moment that stood out to you.",
  "What are you grateful for right now?",
  "How did you take care of yourself today?",
  "What would you like to remember about today?",
  "What challenged you today and how did you handle it?",
  "Describe something beautiful you noticed today.",
  "What made you smile or laugh today?",
  "How are you feeling in your body right now?",
  "What do you need more of in your life?",
  "What are you looking forward to?",
  "What lesson did today teach you?",
  "How did you connect with others today?",
  "What would you tell a friend feeling the same way?",
  "What small victory can you celebrate today?"
];