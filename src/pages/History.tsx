import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, List, Search, Filter, ArrowLeft, Edit, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { format, parseISO, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, subMonths, addMonths } from 'date-fns';
import { useMoodEntries } from '../hooks/useMoodEntries';
// Local type definitions
type ViewMode = 'timeline' | 'calendar';

interface EntryFilters {
  emotion?: EmotionType;
  dateRange?: 'week' | 'month' | 'year' | 'all';
  searchText?: string;
  tags?: string[];
  startDate?: string;
  endDate?: string;
}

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
import { formatDate, getEmotionEmoji, getEmotionLabel, debounce } from '../utils';
import { animations } from '../utils';

const History: React.FC = () => {
  const navigate = useNavigate();
  const { entries, getFilteredEntries, deleteEntry } = useMoodEntries();
  
  const [viewMode, setViewMode] = useState<ViewMode>('timeline');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [searchText, setSearchText] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<EntryFilters>({});

  // Debounced search
  const debouncedSearch = useMemo(
    () => debounce((text: string) => {
      setFilters(prev => ({ ...prev, searchText: text || undefined }));
    }, 300),
    []
  );

  // Handle search input
  const handleSearchChange = (text: string) => {
    setSearchText(text);
    debouncedSearch(text);
  };

  // Get filtered entries
  const filteredEntries = useMemo(() => {
    return getFilteredEntries(filters).sort(
      (a, b) => parseISO(b.entryDate).getTime() - parseISO(a.entryDate).getTime()
    );
  }, [getFilteredEntries, filters]);

  // Calendar data
  const calendarData = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
    
    return days.map(day => {
      const dayEntries = entries.filter(entry => 
        isSameDay(parseISO(entry.entryDate), day)
      );
      return {
        date: day,
        entries: dayEntries,
        hasEntries: dayEntries.length > 0,
      };
    });
  }, [currentMonth, entries]);

  // Handle entry deletion
  const handleDeleteEntry = (entryId: string) => {
    if (window.confirm('Are you sure you want to delete this entry?')) {
      deleteEntry(entryId);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-lavender-50 to-sage-50">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="bg-white/80 backdrop-blur-sm p-4">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => navigate(-1)}
              className="p-2 rounded-full hover:bg-gray-100 transition-colors duration-200"
            >
              <ArrowLeft className="w-6 h-6 text-gray-600" />
            </button>
            <h1 className="text-lg font-semibold text-gray-800">
              History
            </h1>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="p-2 rounded-full hover:bg-gray-100 transition-colors duration-200"
            >
              <Filter className="w-6 h-6 text-gray-600" />
            </button>
          </div>

          {/* Search Bar */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search entries..."
              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-lavender-400 focus:border-transparent transition-all duration-200"
            />
          </div>

          {/* View Mode Toggle */}
          <div className="flex bg-gray-100 rounded-xl p-1">
            <button
              onClick={() => setViewMode('timeline')}
              className={`
                flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-lg transition-all duration-200
                ${viewMode === 'timeline' 
                  ? 'bg-white shadow-sm text-gray-800' 
                  : 'text-gray-600 hover:text-gray-800'
                }
              `}
            >
              <List className="w-4 h-4" />
              <span className="text-sm font-medium">Timeline</span>
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={`
                flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-lg transition-all duration-200
                ${viewMode === 'calendar' 
                  ? 'bg-white shadow-sm text-gray-800' 
                  : 'text-gray-600 hover:text-gray-800'
                }
              `}
            >
              <Calendar className="w-4 h-4" />
              <span className="text-sm font-medium">Calendar</span>
            </button>
          </div>
        </div>

        {/* Filters Panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              className="bg-white mx-4 rounded-xl p-4 shadow-soft mb-4"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
            >
              <h3 className="font-semibold text-gray-800 mb-3">Filters</h3>
              
              {/* Date Range */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    From
                  </label>
                  <input
                    type="date"
                    value={filters.startDate || ''}
                    onChange={(e) => setFilters(prev => ({ 
                      ...prev, 
                      startDate: e.target.value || undefined 
                    }))}
                    className="w-full p-2 border border-gray-200 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    To
                  </label>
                  <input
                    type="date"
                    value={filters.endDate || ''}
                    onChange={(e) => setFilters(prev => ({ 
                      ...prev, 
                      endDate: e.target.value || undefined 
                    }))}
                    className="w-full p-2 border border-gray-200 rounded-lg text-sm"
                  />
                </div>
              </div>
              
              {/* Clear Filters */}
              <button
                onClick={() => {
                  setFilters({});
                  setSearchText('');
                }}
                className="w-full py-2 text-sm text-gray-600 hover:text-gray-800 font-medium"
              >
                Clear All Filters
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Content */}
        <div className="p-4">
          {viewMode === 'timeline' ? (
            /* Timeline View */
            <div className="space-y-4">
              {filteredEntries.length === 0 ? (
                <motion.div
                  className="text-center py-12"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5 }}
                >
                  <div className="text-4xl mb-4">📝</div>
                  <p className="text-gray-500 mb-2">
                    {searchText || Object.keys(filters).length > 0 
                      ? 'No entries match your search criteria'
                      : 'No entries yet'
                    }
                  </p>
                  {(!searchText && Object.keys(filters).length === 0) && (
                    <button
                      onClick={() => navigate('/new-entry')}
                      className="text-lavender-600 hover:text-lavender-700 font-medium"
                    >
                      Create your first entry
                    </button>
                  )}
                </motion.div>
              ) : (
                filteredEntries.map((entry, index) => (
                  <motion.div
                    key={entry.id}
                    className="bg-white rounded-xl p-4 shadow-soft"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ 
                      duration: 0.3, 
                      delay: animations.staggerDelay(index, 0.1) 
                    }}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <div className="text-3xl">
                          {getEmotionEmoji(entry.emotion)}
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-800">
                            {getEmotionLabel(entry.emotion)}
                          </h3>
                          <p className="text-sm text-gray-500">
                            {formatDate.relative(entry.entryDate)} • {formatDate.time(entry.createdAt)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => {/* TODO: Implement edit */}}
                          className="p-2 text-gray-400 hover:text-gray-600 transition-colors duration-200"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteEntry(entry.id)}
                          className="p-2 text-gray-400 hover:text-red-500 transition-colors duration-200"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    
                    {entry.textContent && (
                      <p className="text-gray-700 leading-relaxed mb-3">
                        {entry.textContent}
                      </p>
                    )}
                    
                    {entry.tags && entry.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {entry.tags.map((tag) => (
                          <span
                            key={tag}
                            className="inline-block px-3 py-1 text-xs bg-lavender-100 text-lavender-700 rounded-full"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </motion.div>
                ))
              )}
            </div>
          ) : (
            /* Calendar View */
            <div className="bg-white rounded-xl p-4 shadow-soft">
              {/* Calendar Header */}
              <div className="flex items-center justify-between mb-6">
                <button
                  onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                  className="p-2 rounded-full hover:bg-gray-100 transition-colors duration-200"
                >
                  <ArrowLeft className="w-5 h-5 text-gray-600" />
                </button>
                <h2 className="text-lg font-semibold text-gray-800">
                  {format(currentMonth, 'MMMM yyyy')}
                </h2>
                <button
                  onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                  className="p-2 rounded-full hover:bg-gray-100 transition-colors duration-200 rotate-180"
                >
                  <ArrowLeft className="w-5 h-5 text-gray-600" />
                </button>
              </div>
              
              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-1">
                {/* Day headers */}
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="text-center text-xs font-medium text-gray-500 py-2">
                    {day}
                  </div>
                ))}
                
                {/* Calendar days */}
                {calendarData.map((day, index) => (
                  <motion.div
                    key={day.date.toISOString()}
                    className={`
                      aspect-square p-1 text-center text-sm relative
                      ${day.hasEntries 
                        ? 'bg-lavender-100 rounded-lg' 
                        : 'hover:bg-gray-50 rounded-lg'
                      }
                    `}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ 
                      duration: 0.2, 
                      delay: animations.staggerDelay(index, 0.01) 
                    }}
                  >
                    <div className="text-gray-700">
                      {format(day.date, 'd')}
                    </div>
                    {day.hasEntries && (
                      <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2">
                        <div className="flex space-x-0.5">
                          {day.entries.slice(0, 3).map((entry) => (
                            <div
                              key={entry.id}
                              className="w-1.5 h-1.5 rounded-full bg-lavender-500"
                              title={getEmotionLabel(entry.emotion)}
                            />
                          ))}
                          {day.entries.length > 3 && (
                            <div className="text-xs text-lavender-600 ml-1">
                              +{day.entries.length - 3}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
              
              {/* Calendar Legend */}
              <div className="mt-4 text-center">
                <p className="text-xs text-gray-500">
                  Days with entries are highlighted
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default History;