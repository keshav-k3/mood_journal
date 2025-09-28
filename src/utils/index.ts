import { format, formatDistanceToNow, isToday, isYesterday, parseISO } from 'date-fns';
import { EMOTIONS, WRITING_PROMPTS } from '../types/simple-types';

// Local type definitions
type EmotionType = 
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

interface EmotionConfig {
  type: string;
  label: string;
  emoji: string;
  color: string;
  bgColor: string;
}

/**
 * Format date for display in various contexts
 */
export const formatDate = {
  // Format for entry cards: "Today", "Yesterday", or "Jan 15"
  relative: (date: string | Date): string => {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    
    if (isToday(dateObj)) return 'Today';
    if (isYesterday(dateObj)) return 'Yesterday';
    
    return format(dateObj, 'MMM d');
  },
  
  // Format for detailed view: "January 15, 2024"
  full: (date: string | Date): string => {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return format(dateObj, 'MMMM d, yyyy');
  },
  
  // Format for time: "2:30 PM"
  time: (date: string | Date): string => {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return format(dateObj, 'h:mm a');
  },
  
  // Format for charts: "Jan 15"
  chart: (date: string | Date): string => {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return format(dateObj, 'MMM d');
  },
  
  // Format for input fields: "2024-01-15"
  input: (date: string | Date): string => {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return format(dateObj, 'yyyy-MM-dd');
  },
  
  // Relative time: "2 hours ago"
  ago: (date: string | Date): string => {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return formatDistanceToNow(dateObj, { addSuffix: true });
  },
};

/**
 * Get emotion configuration by type
 */
export const getEmotionConfig = (emotion: EmotionType): EmotionConfig => {
  return (EMOTIONS.find((e: any) => e.type === emotion) || EMOTIONS[0]) as EmotionConfig;
};

/**
 * Get emotion color by type
 */
export const getEmotionColor = (emotion: EmotionType): string => {
  return getEmotionConfig(emotion).color;
};

/**
 * Get emotion emoji by type
 */
export const getEmotionEmoji = (emotion: EmotionType): string => {
  return getEmotionConfig(emotion).emoji;
};

/**
 * Get emotion label by type
 */
export const getEmotionLabel = (emotion: EmotionType): string => {
  return getEmotionConfig(emotion).label;
};

/**
 * Convert emotion to numeric value for calculations (1-10 scale)
 */
export const emotionToNumber = (emotion: EmotionType): number => {
  const index = EMOTIONS.findIndex((e: any) => e.type === emotion);
  return index !== -1 ? index + 1 : 5; // Default to middle value
};

/**
 * Convert numeric value back to emotion type
 */
export const numberToEmotion = (value: number): EmotionType => {
  const index = Math.round(value) - 1;
  return (EMOTIONS[Math.max(0, Math.min(index, EMOTIONS.length - 1))]?.type || 'calm') as EmotionType;
};

/**
 * Get a random writing prompt
 */
export const getRandomPrompt = (): string => {
  return WRITING_PROMPTS[Math.floor(Math.random() * WRITING_PROMPTS.length)];
};

/**
 * Truncate text to specified length
 */
export const truncateText = (text: string, maxLength: number = 100): string => {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + '...';
};

/**
 * Generate a unique ID
 */
export const generateId = (prefix: string = 'id'): string => {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Debounce function for search inputs
 */
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: any;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

/**
 * Validate email format
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Extract tags from text (words starting with #)
 */
export const extractTags = (text: string): string[] => {
  const tagRegex = /#(\w+)/g;
  const tags: string[] = [];
  let match;
  
  while ((match = tagRegex.exec(text)) !== null) {
    tags.push(match[1].toLowerCase());
  }
  
  return [...new Set(tags)]; // Remove duplicates
};

/**
 * Calculate streak from sorted entries
 */
export const calculateStreak = (sortedDates: string[]): number => {
  if (sortedDates.length === 0) return 0;
  
  let streak = 1;
  let currentDate = parseISO(sortedDates[0]);
  
  for (let i = 1; i < sortedDates.length; i++) {
    const nextDate = parseISO(sortedDates[i]);
    const daysDiff = Math.floor(
      (currentDate.getTime() - nextDate.getTime()) / (1000 * 60 * 60 * 24)
    );
    
    if (daysDiff === 1) {
      streak++;
      currentDate = nextDate;
    } else {
      break;
    }
  }
  
  return streak;
};

/**
 * Get mood level description
 */
export const getMoodLevel = (averageMood: number): string => {
  if (averageMood >= 8) return 'Excellent';
  if (averageMood >= 6) return 'Good';
  if (averageMood >= 4) return 'Okay';
  if (averageMood >= 2) return 'Difficult';
  return 'Challenging';
};

/**
 * Get mood level color
 */
export const getMoodLevelColor = (averageMood: number): string => {
  if (averageMood >= 8) return 'text-green-600';
  if (averageMood >= 6) return 'text-blue-600';
  if (averageMood >= 4) return 'text-yellow-600';
  if (averageMood >= 2) return 'text-orange-600';
  return 'text-red-600';
};

/**
 * Format file size for display
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Check if device supports certain features
 */
export const deviceSupports = {
  camera: (): boolean => {
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  },
  
  microphone: (): boolean => {
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  },
  
  notifications: (): boolean => {
    return 'Notification' in window;
  },
  
  localStorage: (): boolean => {
    try {
      const test = 'test';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch {
      return false;
    }
  },
};

/**
 * Color utilities
 */
export const colorUtils = {
  // Convert hex to rgba
  hexToRgba: (hex: string, alpha: number = 1): string => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  },
  
  // Get contrasting text color
  getContrastColor: (hex: string): string => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    return brightness > 128 ? '#000000' : '#FFFFFF';
  },
};

/**
 * Animation utilities
 */
export const animations = {
  // Stagger delay for list items
  staggerDelay: (index: number, baseDelay: number = 0.1): number => {
    return index * baseDelay;
  },
  
  // Spring animation config
  spring: {
    type: 'spring',
    stiffness: 300,
    damping: 30,
  },
  
  // Fade in animation
  fadeIn: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
  },
  
  // Scale animation
  scale: {
    initial: { scale: 0.9, opacity: 0 },
    animate: { scale: 1, opacity: 1 },
    exit: { scale: 0.9, opacity: 0 },
  },
};