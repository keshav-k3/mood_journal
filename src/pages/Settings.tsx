import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, 
  User, 
  Bell, 
  Palette, 
  Download, 
  Upload, 
  Trash2, 
  Shield, 
  HelpCircle,
  ChevronRight,
  Moon,
  Sun,
  Smartphone
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useMoodEntries } from '../hooks/useMoodEntries';
import { useLocalStorage } from '../hooks/useLocalStorage';
// Local type definitions
interface AppPreferences {
  theme: 'light' | 'dark' | 'system';
  notifications: boolean;
  reminderTime: string;
  exportFormat: 'json' | 'csv';
  language: string;
}

interface SettingItem {
  label: string;
  value: string;
  icon?: any;
  action: () => void;
  destructive?: boolean;
}

interface SettingSection {
  title: string;
  icon: any;
  items: SettingItem[];
}
import { animations } from '../utils';

const Settings: React.FC = () => {
  const navigate = useNavigate();
  const { entries, clearAllEntries } = useMoodEntries();
  const [preferences, setPreferences] = useLocalStorage<AppPreferences>('mood_journal_preferences', {
    theme: 'light',
    notifications: true,
    reminderTime: '20:00',
    exportFormat: 'json',
    language: 'en',
  });
  
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showExportOptions, setShowExportOptions] = useState(false);

  // Handle data export
  const handleExport = (format: 'json' | 'csv') => {
    const data = entries;
    let content: string;
    let filename: string;
    let mimeType: string;

    if (format === 'json') {
      content = JSON.stringify(data, null, 2);
      filename = `mood-journal-${new Date().toISOString().split('T')[0]}.json`;
      mimeType = 'application/json';
    } else {
      // CSV format
      const headers = ['Date', 'Emotion', 'Text Content', 'Tags'];
      const csvRows = [
        headers.join(','),
        ...data.map(entry => [
          entry.entryDate,
          entry.emotion,
          `"${(entry.textContent || '').replace(/"/g, '""')}"`,
          `"${(entry.tags || []).join(', ')}"`
        ].join(','))
      ];
      content = csvRows.join('\n');
      filename = `mood-journal-${new Date().toISOString().split('T')[0]}.csv`;
      mimeType = 'text/csv';
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    setShowExportOptions(false);
  };

  // Handle data import
  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const importedData = JSON.parse(content);
        
        // Basic validation
        if (Array.isArray(importedData) && importedData.every(item => 
          item.id && item.emotion && item.entryDate
        )) {
          // TODO: Implement import functionality in useMoodEntries hook
          alert('Import functionality will be available soon!');
        } else {
          alert('Invalid file format. Please select a valid mood journal export file.');
        }
      } catch (error) {
        alert('Error reading file. Please make sure it\'s a valid JSON file.');
      }
    };
    reader.readAsText(file);
    
    // Reset input
    event.target.value = '';
  };

  // Handle delete all data
  const handleDeleteAllData = () => {
    if (showDeleteConfirm) {
      clearAllEntries();
      setShowDeleteConfirm(false);
      alert('All data has been deleted.');
    } else {
      setShowDeleteConfirm(true);
    }
  };

  const settingSections: SettingSection[] = [
    {
      title: 'Appearance',
      icon: Palette,
      items: [
        {
          label: 'Theme',
          value: preferences.theme === 'light' ? 'Light' : preferences.theme === 'dark' ? 'Dark' : 'System',
          icon: preferences.theme === 'light' ? Sun : preferences.theme === 'dark' ? Moon : Smartphone,
          action: () => {
            const themes = ['light', 'dark', 'system'] as const;
            const currentIndex = themes.indexOf(preferences.theme);
            const nextTheme = themes[(currentIndex + 1) % themes.length];
            setPreferences(prev => ({ ...prev, theme: nextTheme }));
          }
        }
      ]
    },
    {
      title: 'Notifications',
      icon: Bell,
      items: [
        {
          label: 'Daily Reminders',
          value: preferences.notifications ? 'On' : 'Off',
          action: () => setPreferences(prev => ({ ...prev, notifications: !prev.notifications }))
        },
        {
          label: 'Reminder Time',
          value: preferences.reminderTime,
          action: () => {
            const time = prompt('Enter reminder time (HH:MM format):', preferences.reminderTime);
            if (time && /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(time)) {
              setPreferences(prev => ({ ...prev, reminderTime: time }));
            }
          }
        }
      ]
    },
    {
      title: 'Data & Privacy',
      icon: Shield,
      items: [
        {
          label: 'Export Data',
          value: `${entries.length} entries`,
          icon: Download,
          action: () => setShowExportOptions(true)
        },
        {
          label: 'Import Data',
          value: 'From file',
          icon: Upload,
          action: () => {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = '.json';
            input.onchange = handleImport as any;
            input.click();
          }
        },
        {
          label: 'Delete All Data',
          value: showDeleteConfirm ? 'Tap again to confirm' : 'Permanent action',
          icon: Trash2,
          action: handleDeleteAllData,
          destructive: true
        }
      ]
    },
    {
      title: 'Support',
      icon: HelpCircle,
      items: [
        {
          label: 'About',
          value: 'Version 1.0.0',
          action: () => alert('Mood Journal v1.0.0\n\nA simple and beautiful way to track your emotions and mental well-being.')
        },
        {
          label: 'Privacy Policy',
          value: 'View policy',
          action: () => alert('Privacy Policy\n\nYour data is stored locally on your device and is never shared with third parties. You have full control over your data and can export or delete it at any time.')
        }
      ]
    }
  ];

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
              Settings
            </h1>
            <div className="w-10" /> {/* Spacer */}
          </div>
        </div>

        {/* Content */}
        <div className="p-4 space-y-6">
          {/* Profile Section */}
          <motion.div
            className="bg-white rounded-xl p-4 shadow-soft"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gradient-to-br from-lavender-400 to-sage-400 rounded-full flex items-center justify-center">
                <User className="w-8 h-8 text-white" />
              </div>
              <div className="flex-1">
                <h2 className="text-lg font-semibold text-gray-800">
                  Welcome back!
                </h2>
                <p className="text-gray-500 text-sm">
                  {entries.length} entries • Keep tracking your journey
                </p>
              </div>
            </div>
          </motion.div>

          {/* Settings Sections */}
          {settingSections.map((section, sectionIndex) => {
            const SectionIcon = section.icon;
            return (
              <motion.div
                key={section.title}
                className="bg-white rounded-xl shadow-soft overflow-hidden"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ 
                  duration: 0.3, 
                  delay: animations.staggerDelay(sectionIndex, 0.1) 
                }}
              >
                <div className="p-4 border-b border-gray-100">
                  <div className="flex items-center space-x-3">
                    <SectionIcon className="w-5 h-5 text-gray-600" />
                    <h3 className="font-semibold text-gray-800">
                      {section.title}
                    </h3>
                  </div>
                </div>
                <div className="divide-y divide-gray-100">
                  {section.items.map((item) => {
                    const ItemIcon = item.icon;
                    return (
                      <button
                        key={item.label}
                        onClick={item.action}
                        className={`
                          w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors duration-200
                          ${item.destructive ? 'hover:bg-red-50' : ''}
                        `}
                      >
                        <div className="flex items-center space-x-3">
                          {ItemIcon && (
                            <ItemIcon className={`
                              w-5 h-5 
                              ${item.destructive ? 'text-red-500' : 'text-gray-500'}
                            `} />
                          )}
                          <span className={`
                            font-medium 
                            ${item.destructive ? 'text-red-600' : 'text-gray-800'}
                          `}>
                            {item.label}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className={`
                            text-sm 
                            ${item.destructive 
                              ? showDeleteConfirm 
                                ? 'text-red-600 font-medium' 
                                : 'text-red-500'
                              : 'text-gray-500'
                            }
                          `}>
                            {item.value}
                          </span>
                          <ChevronRight className="w-4 h-4 text-gray-400" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            );
          })}

          {/* Export Options Modal */}
          {showExportOptions && (
            <motion.div
              className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowExportOptions(false)}
            >
              <motion.div
                className="bg-white rounded-xl p-6 w-full max-w-sm"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                onClick={(e) => e.stopPropagation()}
              >
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  Export Format
                </h3>
                <div className="space-y-3">
                  <button
                    onClick={() => handleExport('json')}
                    className="w-full p-3 text-left border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                  >
                    <div className="font-medium text-gray-800">JSON</div>
                    <div className="text-sm text-gray-500">
                      Complete data with all fields
                    </div>
                  </button>
                  <button
                    onClick={() => handleExport('csv')}
                    className="w-full p-3 text-left border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                  >
                    <div className="font-medium text-gray-800">CSV</div>
                    <div className="text-sm text-gray-500">
                      Spreadsheet compatible format
                    </div>
                  </button>
                </div>
                <button
                  onClick={() => setShowExportOptions(false)}
                  className="w-full mt-4 py-2 text-gray-600 hover:text-gray-800 font-medium"
                >
                  Cancel
                </button>
              </motion.div>
            </motion.div>
          )}

          {/* App Info */}
          <div className="text-center py-8">
            <p className="text-gray-400 text-sm">
              Made with 💜 for your mental well-being
            </p>
            <p className="text-gray-400 text-xs mt-1">
              Data stored securely on your device
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;