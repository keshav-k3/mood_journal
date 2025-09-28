import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, TrendingUp, PieChart, Cloud, Lightbulb, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Line, Pie } from 'react-chartjs-2';
import { subDays, format, parseISO } from 'date-fns';
import { useMoodEntries } from '../hooks/useMoodEntries';
// Local type definitions
type DateRange = '7days' | '30days' | '90days' | 'all';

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

interface InsightData {
  type: 'positive' | 'neutral' | 'concern';
  title: string;
  description: string;
  value?: string;
  suggestion?: string;
}
import { getEmotionLabel, getEmotionColor, emotionToNumber, animations } from '../utils';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const Trends: React.FC = () => {
  const navigate = useNavigate();
  const { 
    getTrendData, 
    getEmotionBreakdown, 
    getWordCloudData, 
    getInsights 
  } = useMoodEntries();
  
  const [dateRange, setDateRange] = useState<DateRange>('30days');
  const [activeTab, setActiveTab] = useState<'trends' | 'emotions' | 'words' | 'insights'>('trends');

  // Calculate date range
  const getDateRangeData = (range: DateRange) => {
    const endDate = new Date();
    let startDate: Date;
    
    switch (range) {
      case '7days':
        startDate = subDays(endDate, 7);
        break;
      case '30days':
        startDate = subDays(endDate, 30);
        break;
      case '90days':
        startDate = subDays(endDate, 90);
        break;
      default:
        startDate = subDays(endDate, 30);
    }
    
    return { startDate, endDate };
  };

  const { startDate, endDate } = getDateRangeData(dateRange);
  
  // Get data for charts
  const trendData = useMemo(() => {
    const days = dateRange === '7days' ? 7 : dateRange === '30days' ? 30 : dateRange === '90days' ? 90 : 365;
    return getTrendData(days);
  }, [getTrendData, startDate, endDate]);
  
  const emotionBreakdown = useMemo(() => {
    return getEmotionBreakdown();
  }, [getEmotionBreakdown, startDate, endDate]);
  
  const wordCloudData = useMemo(() => {
    return getWordCloudData();
  }, [getWordCloudData, startDate, endDate]);
  
  const insights = useMemo(() => {
    return getInsights();
  }, [getInsights, startDate, endDate]);

  // Chart configurations
  const lineChartData = {
    labels: trendData.map(item => format(parseISO(item.date), 'MMM dd')),
    datasets: [
      {
        label: 'Mood Level',
        data: trendData.map(item => emotionToNumber(item.averageMood as unknown as EmotionType)),
        borderColor: '#9333EA',
        backgroundColor: 'rgba(147, 51, 234, 0.1)',
        borderWidth: 3,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#9333EA',
        pointBorderColor: '#FFFFFF',
        pointBorderWidth: 2,
        pointRadius: 6,
        pointHoverRadius: 8,
      },
    ],
  };

  const lineChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        titleColor: '#374151',
        bodyColor: '#6B7280',
        borderColor: '#E5E7EB',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: false,
        callbacks: {
          label: (context: any) => {
            const moodLabels = ['Very Low', 'Low', 'Neutral', 'Good', 'Excellent'];
            return `Mood: ${moodLabels[context.parsed.y - 1] || 'Unknown'}`;
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: false,
        min: 1,
        max: 5,
        ticks: {
          stepSize: 1,
          callback: (value: any) => {
            const labels = ['', 'Very Low', 'Low', 'Neutral', 'Good', 'Excellent'];
            return labels[value] || '';
          },
          color: '#6B7280',
          font: {
            size: 12,
          },
        },
        grid: {
          color: 'rgba(229, 231, 235, 0.5)',
        },
      },
      x: {
        ticks: {
          color: '#6B7280',
          font: {
            size: 12,
          },
        },
        grid: {
          display: false,
        },
      },
    },
  };

  const pieChartData = {
    labels: emotionBreakdown.map(item => getEmotionLabel(item.emotion)),
    datasets: [
      {
        data: emotionBreakdown.map(item => item.count),
        backgroundColor: emotionBreakdown.map(item => getEmotionColor(item.emotion)),
        borderWidth: 0,
        hoverBorderWidth: 2,
        hoverBorderColor: '#FFFFFF',
      },
    ],
  };

  const pieChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          padding: 20,
          usePointStyle: true,
          pointStyle: 'circle',
          font: {
            size: 12,
          },
          color: '#374151',
        },
      },
      tooltip: {
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        titleColor: '#374151',
        bodyColor: '#6B7280',
        borderColor: '#E5E7EB',
        borderWidth: 1,
        cornerRadius: 8,
        callbacks: {
          label: (context: any) => {
            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
            const percentage = ((context.parsed / total) * 100).toFixed(1);
            return `${context.label}: ${context.parsed} entries (${percentage}%)`;
          },
        },
      },
    },
  };

  const tabs = [
    { id: 'trends', label: 'Trends', icon: TrendingUp },
    { id: 'emotions', label: 'Emotions', icon: PieChart },
    { id: 'words', label: 'Words', icon: Cloud },
    { id: 'insights', label: 'Insights', icon: Lightbulb },
  ] as const;

  const dateRangeOptions = [
    { value: '7days', label: '7 Days' },
    { value: '30days', label: '30 Days' },
    { value: '90days', label: '90 Days' },
  ] as const;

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
              Trends & Analytics
            </h1>
            <div className="w-10" /> {/* Spacer */}
          </div>

          {/* Date Range Selector */}
          <div className="flex items-center space-x-2 mb-4">
            <Calendar className="w-5 h-5 text-gray-500" />
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as DateRange)}
              className="flex-1 p-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-lavender-400 focus:border-transparent"
            >
              {dateRangeOptions.map(option => (
                <option key={option.value} value={option.value}>
                  Last {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Tab Navigation */}
          <div className="flex bg-gray-100 rounded-xl p-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    flex-1 flex flex-col items-center justify-center py-2 px-2 rounded-lg transition-all duration-200
                    ${activeTab === tab.id 
                      ? 'bg-white shadow-sm text-gray-800' 
                      : 'text-gray-600 hover:text-gray-800'
                    }
                  `}
                >
                  <Icon className="w-4 h-4 mb-1" />
                  <span className="text-xs font-medium">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          {activeTab === 'trends' && (
            <motion.div
              className="bg-white rounded-xl p-4 shadow-soft"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <h2 className="text-lg font-semibold text-gray-800 mb-4">
                Mood Trends
              </h2>
              {trendData.length > 0 ? (
                <div className="h-64">
                  <Line data={lineChartData} options={lineChartOptions} />
                </div>
              ) : (
                <div className="text-center py-12">
                  <TrendingUp className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">
                    Not enough data to show trends
                  </p>
                  <p className="text-sm text-gray-400 mt-2">
                    Add more entries to see your mood patterns
                  </p>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'emotions' && (
            <motion.div
              className="bg-white rounded-xl p-4 shadow-soft"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <h2 className="text-lg font-semibold text-gray-800 mb-4">
                Emotion Breakdown
              </h2>
              {emotionBreakdown.length > 0 ? (
                <div className="h-64">
                  <Pie data={pieChartData} options={pieChartOptions} />
                </div>
              ) : (
                <div className="text-center py-12">
                  <PieChart className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">
                    No emotion data available
                  </p>
                  <p className="text-sm text-gray-400 mt-2">
                    Start logging your emotions to see the breakdown
                  </p>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'words' && (
            <motion.div
              className="bg-white rounded-xl p-4 shadow-soft"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <h2 className="text-lg font-semibold text-gray-800 mb-4">
                Word Cloud
              </h2>
              {wordCloudData.length > 0 ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2 justify-center">
                    {wordCloudData.slice(0, 20).map((word, index) => {
                      const fontSize = Math.max(12, Math.min(24, word.count * 2 + 12));
                      const opacity = Math.max(0.4, Math.min(1, word.count / 5));
                      return (
                        <motion.span
                          key={word.word}
                          className="inline-block px-3 py-1 rounded-full bg-gradient-to-r from-lavender-100 to-sage-100 text-gray-700 font-medium"
                          style={{ 
                            fontSize: `${fontSize}px`,
                            opacity: opacity
                          }}
                          initial={{ opacity: 0, scale: 0 }}
                          animate={{ opacity: opacity, scale: 1 }}
                          transition={{ 
                            duration: 0.3, 
                            delay: animations.staggerDelay(index, 0.05) 
                          }}
                        >
                          {word.word}
                          <span className="ml-1 text-xs text-gray-500">
                            {word.count}
                          </span>
                        </motion.span>
                      );
                    })}
                  </div>
                  {wordCloudData.length > 20 && (
                    <p className="text-center text-sm text-gray-500">
                      Showing top 20 words from your entries
                    </p>
                  )}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Cloud className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">
                    No words to display
                  </p>
                  <p className="text-sm text-gray-400 mt-2">
                    Write more detailed entries to see common words
                  </p>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'insights' && (
            <motion.div
              className="space-y-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              {Array.isArray(insights) && insights.length > 0 ? (
                insights.map((insight: InsightData, index: number) => (
                  <motion.div
                    key={index}
                    className="bg-white rounded-xl p-4 shadow-soft"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ 
                      duration: 0.3, 
                      delay: animations.staggerDelay(index, 0.1) 
                    }}
                  >
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0">
                        <div className={`
                          w-8 h-8 rounded-full flex items-center justify-center
                          ${insight.type === 'positive' 
                            ? 'bg-green-100 text-green-600' 
                            : insight.type === 'concern'
                            ? 'bg-red-100 text-red-600'
                            : 'bg-blue-100 text-blue-600'
                          }
                        `}>
                          <Lightbulb className="w-4 h-4" />
                        </div>
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800 mb-1">
                          {insight.title}
                        </h3>
                        <p className="text-gray-600 text-sm leading-relaxed">
                          {insight.description}
                        </p>
                        {insight.suggestion && (
                          <p className="text-lavender-600 text-sm mt-2 font-medium">
                            💡 {insight.suggestion}
                          </p>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="bg-white rounded-xl p-4 shadow-soft">
                  <div className="text-center py-12">
                    <Lightbulb className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">
                      No insights available yet
                    </p>
                    <p className="text-sm text-gray-400 mt-2">
                      Keep logging your moods to get personalized insights
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Trends;