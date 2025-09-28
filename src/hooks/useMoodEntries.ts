import { useMemo, useCallback } from 'react';
import { format, startOfDay, endOfDay, subDays, isWithinInterval, parseISO } from 'date-fns';
import { useLocalStorage } from './useLocalStorage';
import { STORAGE_KEYS, EMOTIONS } from '../types/simple-types';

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

interface MoodEntry {
  id: string;
  emotion: EmotionType;
  textContent?: string;
  photoUrl?: string;
  voiceNoteUrl?: string;
  tags?: string[];
  entryDate: string;
  createdAt: string;
  updatedAt: string;
}

interface EntryFilters {
  startDate?: string;
  endDate?: string;
  emotions?: EmotionType[];
  searchText?: string;
  tags?: string[];
}

interface TrendData {
  date: string;
  averageMood: number;
  entryCount: number;
}

interface EmotionCount {
  emotion: EmotionType;
  count: number;
  percentage: number;
}

interface WordCount {
  word: string;
  count: number;
  weight: number;
}

interface InsightData {
  totalEntries: number;
  currentStreak: number;
  longestStreak: number;
  mostCommonEmotion: EmotionType;
  averageMoodThisWeek: number;
  averageMoodLastWeek: number;
  moodTrend: 'improving' | 'declining' | 'stable';
}

/**
 * Custom hook for managing mood entries
 */
export function useMoodEntries() {
  const [entries, setEntries] = useLocalStorage<MoodEntry[]>(STORAGE_KEYS.MOOD_ENTRIES, []);

  // Add a new mood entry
  const addEntry = useCallback(
    (entryData: Omit<MoodEntry, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const newEntry: MoodEntry = {
        ...entryData,
        id: `entry_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        createdAt: now,
        updatedAt: now,
      };

      setEntries((prev) => [newEntry, ...prev]);
      return newEntry;
    },
    [setEntries]
  );

  // Update an existing entry
  const updateEntry = useCallback(
    (id: string, updates: Partial<Omit<MoodEntry, 'id' | 'createdAt'>>) => {
      setEntries((prev) =>
        prev.map((entry) =>
          entry.id === id
            ? { ...entry, ...updates, updatedAt: new Date().toISOString() }
            : entry
        )
      );
    },
    [setEntries]
  );

  // Delete an entry
  const deleteEntry = useCallback(
    (id: string) => {
      setEntries((prev) => prev.filter((entry) => entry.id !== id));
    },
    [setEntries]
  );

  // Get entries with filters
  const getFilteredEntries = useCallback(
    (filters: EntryFilters = {}) => {
      return entries.filter((entry) => {
        // Date range filter
        if (filters.startDate || filters.endDate) {
          const entryDate = parseISO(entry.entryDate);
          const start = filters.startDate ? startOfDay(parseISO(filters.startDate)) : new Date(0);
          const end = filters.endDate ? endOfDay(parseISO(filters.endDate)) : new Date();
          
          if (!isWithinInterval(entryDate, { start, end })) {
            return false;
          }
        }

        // Emotion filter
        if (filters.emotions && filters.emotions.length > 0) {
          if (!filters.emotions.includes(entry.emotion)) {
            return false;
          }
        }

        // Text search filter
        if (filters.searchText) {
          const searchLower = filters.searchText.toLowerCase();
          const textMatch = entry.textContent?.toLowerCase().includes(searchLower);
          const tagMatch = entry.tags?.some(tag => tag.toLowerCase().includes(searchLower));
          
          if (!textMatch && !tagMatch) {
            return false;
          }
        }

        // Tags filter
        if (filters.tags && filters.tags.length > 0) {
          if (!entry.tags || !filters.tags.some(tag => entry.tags!.includes(tag))) {
            return false;
          }
        }

        return true;
      });
    },
    [entries]
  );

  // Get recent entries (last 7 days)
  const recentEntries = useMemo(() => {
    const sevenDaysAgo = subDays(new Date(), 7);
    return entries
      .filter((entry) => parseISO(entry.entryDate) >= sevenDaysAgo)
      .slice(0, 5);
  }, [entries]);

  // Calculate current streak
  const currentStreak = useMemo(() => {
    if (entries.length === 0) return 0;

    const sortedEntries = [...entries].sort(
      (a, b) => parseISO(b.entryDate).getTime() - parseISO(a.entryDate).getTime()
    );

    let streak = 0;
    let currentDate = new Date();
    
    for (const entry of sortedEntries) {
      const entryDate = startOfDay(parseISO(entry.entryDate));
      const checkDate = startOfDay(currentDate);
      
      if (entryDate.getTime() === checkDate.getTime()) {
        streak++;
        currentDate = subDays(currentDate, 1);
      } else if (entryDate.getTime() === subDays(checkDate, 1).getTime()) {
        streak++;
        currentDate = subDays(currentDate, 1);
      } else {
        break;
      }
    }

    return streak;
  }, [entries]);

  // Get trend data for charts
  const getTrendData = useCallback(
    (days: number = 30): TrendData[] => {
      const endDate = new Date();
      
      const trendData: TrendData[] = [];
      
      for (let i = 0; i < days; i++) {
        const date = subDays(endDate, days - 1 - i);
        const dateStr = format(date, 'yyyy-MM-dd');
        
        const dayEntries = entries.filter(
          (entry) => format(parseISO(entry.entryDate), 'yyyy-MM-dd') === dateStr
        );
        
        // Convert emotions to numeric values for averaging
        const emotionValues = dayEntries.map((entry) => {
          const emotionIndex = EMOTIONS.findIndex(e => e.type === entry.emotion);
          return emotionIndex !== -1 ? emotionIndex + 1 : 5; // Default to middle value
        });
        
        const averageMood = emotionValues.length > 0 
          ? emotionValues.reduce((sum, val) => sum + val, 0) / emotionValues.length
          : 0;
        
        trendData.push({
          date: dateStr,
          averageMood,
          entryCount: dayEntries.length,
        });
      }
      
      return trendData;
    },
    [entries]
  );

  // Get emotion breakdown
  const getEmotionBreakdown = useCallback((): EmotionCount[] => {
    const emotionCounts = new Map<EmotionType, number>();
    
    entries.forEach((entry) => {
      emotionCounts.set(entry.emotion, (emotionCounts.get(entry.emotion) || 0) + 1);
    });
    
    const total = entries.length;
    
    return Array.from(emotionCounts.entries()).map(([emotion, count]) => ({
      emotion,
      count,
      percentage: total > 0 ? (count / total) * 100 : 0,
    }));
  }, [entries]);

  // Get word cloud data
  const getWordCloudData = useCallback((): WordCount[] => {
    const wordCounts = new Map<string, number>();
    
    entries.forEach((entry) => {
      if (entry.textContent) {
        // Simple word extraction (can be improved with better NLP)
        const words = entry.textContent
          .toLowerCase()
          .replace(/[^a-zA-Z\s]/g, '')
          .split(/\s+/)
          .filter((word) => word.length > 3); // Filter out short words
        
        words.forEach((word) => {
          wordCounts.set(word, (wordCounts.get(word) || 0) + 1);
        });
      }
    });
    
    const maxCount = Math.max(...Array.from(wordCounts.values()));
    
    return Array.from(wordCounts.entries())
      .map(([word, count]) => ({
        word,
        count,
        weight: maxCount > 0 ? count / maxCount : 0,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 50); // Top 50 words
  }, [entries]);

  // Get insights data
  const getInsights = useCallback((): InsightData => {
    const thisWeekEntries = entries.filter((entry) => {
      const entryDate = parseISO(entry.entryDate);
      const weekAgo = subDays(new Date(), 7);
      return entryDate >= weekAgo;
    });
    
    const lastWeekEntries = entries.filter((entry) => {
      const entryDate = parseISO(entry.entryDate);
      const twoWeeksAgo = subDays(new Date(), 14);
      const weekAgo = subDays(new Date(), 7);
      return entryDate >= twoWeeksAgo && entryDate < weekAgo;
    });
    
    const emotionBreakdown = getEmotionBreakdown();
    const mostCommonEmotion = emotionBreakdown.reduce(
      (max, current) => (current.count > max.count ? current : max),
      emotionBreakdown[0] || { emotion: 'calm' as EmotionType, count: 0, percentage: 0 }
    );
    
    // Calculate average mood scores
    const calculateAverageMood = (entryList: MoodEntry[]) => {
      if (entryList.length === 0) return 5;
      const total = entryList.reduce((sum, entry) => {
        const emotionIndex = EMOTIONS.findIndex(e => e.type === entry.emotion);
        return sum + (emotionIndex !== -1 ? emotionIndex + 1 : 5);
      }, 0);
      return total / entryList.length;
    };
    
    const avgThisWeek = calculateAverageMood(thisWeekEntries);
    const avgLastWeek = calculateAverageMood(lastWeekEntries);
    
    let moodTrend: 'improving' | 'declining' | 'stable' = 'stable';
    const difference = avgThisWeek - avgLastWeek;
    if (Math.abs(difference) > 0.5) {
      moodTrend = difference > 0 ? 'improving' : 'declining';
    }
    
    return {
      totalEntries: entries.length,
      currentStreak,
      longestStreak: currentStreak, // Simplified - could track historical streaks
      mostCommonEmotion: mostCommonEmotion.emotion,
      averageMoodThisWeek: avgThisWeek,
      averageMoodLastWeek: avgLastWeek,
      moodTrend,
    };
  }, [entries, currentStreak, getEmotionBreakdown]);

  // Clear all entries
  const clearAllEntries = useCallback(() => {
    setEntries([]);
  }, [setEntries]);

  return {
    entries,
    recentEntries,
    currentStreak,
    addEntry,
    updateEntry,
    deleteEntry,
    clearAllEntries,
    getFilteredEntries,
    getTrendData,
    getEmotionBreakdown,
    getWordCloudData,
    getInsights,
  };
}