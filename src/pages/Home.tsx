import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Calendar, TrendingUp, Flame } from 'lucide-react';
import { useMoodEntries } from '../hooks/useMoodEntries';
import { formatDate, getEmotionEmoji, getEmotionLabel, truncateText } from '../utils';
import { animations } from '../utils';

const Home: React.FC = () => {
  const { recentEntries, currentStreak, getInsights } = useMoodEntries();
  const insights = getInsights();

  return (
    <div className="min-h-screen bg-gradient-to-br from-lavender-50 to-sage-50 p-4">
      <div className="max-w-md mx-auto space-y-6">
        {/* Header */}
        <motion.div
          className="text-center py-6"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            How are you feeling?
          </h1>
          <p className="text-gray-600">
            Take a moment to check in with yourself
          </p>
        </motion.div>

        {/* Quick Entry Button */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Link
            to="/new-entry"
            className="block w-full bg-gradient-to-r from-lavender-400 to-sage-400 text-white rounded-2xl p-6 shadow-soft hover:shadow-lg transition-all duration-300 transform hover:scale-105"
          >
            <div className="flex items-center justify-center space-x-3">
              <Plus className="w-6 h-6" />
              <span className="text-lg font-semibold">New Entry</span>
            </div>
            <p className="text-center text-white/80 mt-2 text-sm">
              Capture your current mood
            </p>
          </Link>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-4">
          {/* Streak Card */}
          <motion.div
            className="bg-white rounded-xl p-4 shadow-soft"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <div className="flex items-center space-x-2 mb-2">
              <Flame className="w-5 h-5 text-orange-500" />
              <span className="text-sm font-medium text-gray-600">Streak</span>
            </div>
            <div className="text-2xl font-bold text-gray-800">
              {currentStreak}
            </div>
            <div className="text-xs text-gray-500">
              {currentStreak === 1 ? 'day' : 'days'}
            </div>
          </motion.div>

          {/* Total Entries Card */}
          <motion.div
            className="bg-white rounded-xl p-4 shadow-soft"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <div className="flex items-center space-x-2 mb-2">
              <Calendar className="w-5 h-5 text-blue-500" />
              <span className="text-sm font-medium text-gray-600">Entries</span>
            </div>
            <div className="text-2xl font-bold text-gray-800">
              {insights.totalEntries}
            </div>
            <div className="text-xs text-gray-500">
              total
            </div>
          </motion.div>
        </div>

        {/* Recent Entries */}
        <motion.div
          className="bg-white rounded-xl p-6 shadow-soft"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Recent Entries</h2>
            <Link
              to="/history"
              className="text-sm text-lavender-600 hover:text-lavender-700 font-medium"
            >
              View All
            </Link>
          </div>

          {recentEntries.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-4xl mb-3">📝</div>
              <p className="text-gray-500 mb-4">
                No entries yet. Start your journey!
              </p>
              <Link
                to="/new-entry"
                className="inline-flex items-center space-x-2 text-lavender-600 hover:text-lavender-700 font-medium"
              >
                <Plus className="w-4 h-4" />
                <span>Create your first entry</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentEntries.map((entry, index) => (
                <motion.div
                  key={entry.id}
                  className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ 
                    duration: 0.3, 
                    delay: 0.6 + animations.staggerDelay(index, 0.1) 
                  }}
                >
                  <div className="text-2xl">
                    {getEmotionEmoji(entry.emotion)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-800">
                        {getEmotionLabel(entry.emotion)}
                      </span>
                      <span className="text-xs text-gray-500">
                        {formatDate.relative(entry.entryDate)}
                      </span>
                    </div>
                    {entry.textContent && (
                      <p className="text-sm text-gray-600 leading-relaxed">
                        {truncateText(entry.textContent, 80)}
                      </p>
                    )}
                    {entry.tags && entry.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {entry.tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="inline-block px-2 py-1 text-xs bg-lavender-100 text-lavender-700 rounded-full"
                          >
                            #{tag}
                          </span>
                        ))}
                        {entry.tags.length > 3 && (
                          <span className="text-xs text-gray-400">
                            +{entry.tags.length - 3} more
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          className="grid grid-cols-2 gap-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.7 }}
        >
          <Link
            to="/history"
            className="flex items-center justify-center space-x-2 bg-white rounded-xl p-4 shadow-soft hover:shadow-lg transition-all duration-300 transform hover:scale-105"
          >
            <Calendar className="w-5 h-5 text-blue-500" />
            <span className="font-medium text-gray-700">History</span>
          </Link>
          
          <Link
            to="/trends"
            className="flex items-center justify-center space-x-2 bg-white rounded-xl p-4 shadow-soft hover:shadow-lg transition-all duration-300 transform hover:scale-105"
          >
            <TrendingUp className="w-5 h-5 text-green-500" />
            <span className="font-medium text-gray-700">Trends</span>
          </Link>
        </motion.div>

        {/* Motivational Message */}
        {currentStreak > 0 && (
          <motion.div
            className="bg-gradient-to-r from-sage-100 to-lavender-100 rounded-xl p-4 text-center"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.8 }}
          >
            <div className="text-2xl mb-2">🎉</div>
            <p className="text-sm font-medium text-gray-700">
              {currentStreak === 1 
                ? "Great start! You've begun your mindfulness journey."
                : currentStreak < 7
                ? `Amazing! ${currentStreak} days of self-reflection.`
                : currentStreak < 30
                ? `Incredible! ${currentStreak} days strong. You're building a great habit!`
                : `Outstanding! ${currentStreak} days of consistent self-care. You're an inspiration!`
              }
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Home;