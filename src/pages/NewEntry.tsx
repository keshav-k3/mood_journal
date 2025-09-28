import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Camera, Mic, Hash, Shuffle, Save } from 'lucide-react';
import { useMoodEntries } from '../hooks/useMoodEntries';
import { EMOTIONS } from '../types/simple-types';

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

interface NewEntryFormData {
  emotion: EmotionType | null;
  textContent: string;
  tags: string[];
  photo?: File;
  voiceNote?: Blob;
}
import { getRandomPrompt, extractTags, formatDate } from '../utils';
import { animations } from '../utils';

const NewEntry: React.FC = () => {
  const navigate = useNavigate();
  const { addEntry } = useMoodEntries();
  
  const [formData, setFormData] = useState<NewEntryFormData>({
    emotion: null,
    textContent: '',
    tags: [],
  });
  
  const [currentPrompt, setCurrentPrompt] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);

  // Generate initial prompt
  useEffect(() => {
    setCurrentPrompt(getRandomPrompt());
  }, []);

  // Handle emotion selection
  const handleEmotionSelect = (emotion: EmotionType) => {
    setFormData(prev => ({ ...prev, emotion }));
  };

  // Handle text change and extract tags
  const handleTextChange = (text: string) => {
    const tags = extractTags(text);
    setFormData(prev => ({ ...prev, textContent: text, tags }));
  };

  // Generate new prompt
  const generateNewPrompt = () => {
    setCurrentPrompt(getRandomPrompt());
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.emotion) {
      alert('Please select an emotion');
      return;
    }

    setIsSubmitting(true);
    
    try {
      const today = new Date();
      addEntry({
        emotion: formData.emotion,
        textContent: formData.textContent.trim() || undefined,
        tags: formData.tags.length > 0 ? formData.tags : undefined,
        entryDate: formatDate.input(today),
      });
      
      // Navigate back to home with success message
      navigate('/', { replace: true });
    } catch (error) {
      console.error('Error saving entry:', error);
      alert('Failed to save entry. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-lavender-50 to-sage-50">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-4 bg-white/80 backdrop-blur-sm">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors duration-200"
          >
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          <h1 className="text-lg font-semibold text-gray-800">
            New Entry
          </h1>
          <div className="w-10" /> {/* Spacer */}
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-6">
          {/* Date Display */}
          <motion.div
            className="text-center"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <p className="text-gray-600">
              {formatDate.full(new Date())}
            </p>
          </motion.div>

          {/* Emotion Selector */}
          <motion.div
            className="bg-white rounded-xl p-6 shadow-soft"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              How are you feeling?
            </h2>
            <div className="grid grid-cols-3 gap-3">
              {EMOTIONS.map((emotion, index) => (
                <motion.button
                  key={emotion.type}
                  type="button"
                  onClick={() => handleEmotionSelect(emotion.type as EmotionType)}
                  className={`
                    relative p-4 rounded-xl border-2 transition-all duration-300
                    ${formData.emotion === emotion.type
                      ? 'border-lavender-400 bg-lavender-50 shadow-md scale-105'
                      : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
                    }
                  `}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ 
                    duration: 0.3, 
                    delay: 0.2 + animations.staggerDelay(index, 0.05) 
                  }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <div className="text-2xl mb-2">{emotion.emoji}</div>
                  <div className="text-xs font-medium text-gray-700">
                    {emotion.label}
                  </div>
                  {formData.emotion === emotion.type && (
                    <motion.div
                      className="absolute inset-0 rounded-xl bg-lavender-400/10"
                      layoutId="emotion-selection"
                      transition={{ duration: 0.2 }}
                    />
                  )}
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* Text Input with Prompt */}
          <motion.div
            className="bg-white rounded-xl p-6 shadow-soft"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-800">
                Tell us more
              </h2>
              <button
                type="button"
                onClick={() => setShowPrompt(!showPrompt)}
                className="text-sm text-lavender-600 hover:text-lavender-700 font-medium"
              >
                {showPrompt ? 'Hide prompt' : 'Show prompt'}
              </button>
            </div>

            <AnimatePresence>
              {showPrompt && (
                <motion.div
                  className="mb-4 p-4 bg-sage-50 rounded-lg border border-sage-200"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="flex items-start justify-between">
                    <p className="text-sm text-gray-700 leading-relaxed flex-1">
                      {currentPrompt}
                    </p>
                    <button
                      type="button"
                      onClick={generateNewPrompt}
                      className="ml-2 p-1 text-sage-600 hover:text-sage-700 transition-colors duration-200"
                      title="Get new prompt"
                    >
                      <Shuffle className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <textarea
              value={formData.textContent}
              onChange={(e) => handleTextChange(e.target.value)}
              placeholder="What's on your mind? Use #tags to categorize your thoughts..."
              className="w-full h-32 p-4 border border-gray-200 rounded-lg resize-none focus:ring-2 focus:ring-lavender-400 focus:border-transparent transition-all duration-200"
              maxLength={1000}
            />
            
            <div className="flex items-center justify-between mt-2">
              <div className="text-xs text-gray-500">
                {formData.textContent.length}/1000 characters
              </div>
              {formData.tags.length > 0 && (
                <div className="flex items-center space-x-1">
                  <Hash className="w-3 h-3 text-gray-400" />
                  <span className="text-xs text-gray-500">
                    {formData.tags.length} tag{formData.tags.length !== 1 ? 's' : ''}
                  </span>
                </div>
              )}
            </div>

            {/* Display extracted tags */}
            {formData.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {formData.tags.map((tag) => (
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

          {/* Media Upload Placeholders */}
          <motion.div
            className="bg-white rounded-xl p-6 shadow-soft"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Add media (coming soon)
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                disabled
                className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-gray-200 rounded-lg text-gray-400 cursor-not-allowed"
              >
                <Camera className="w-8 h-8 mb-2" />
                <span className="text-sm font-medium">Add Photo</span>
              </button>
              
              <button
                type="button"
                disabled
                className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-gray-200 rounded-lg text-gray-400 cursor-not-allowed"
              >
                <Mic className="w-8 h-8 mb-2" />
                <span className="text-sm font-medium">Voice Note</span>
              </button>
            </div>
          </motion.div>

          {/* Submit Button */}
          <motion.button
            type="submit"
            disabled={!formData.emotion || isSubmitting}
            className={`
              w-full py-4 rounded-xl font-semibold text-white transition-all duration-300
              ${formData.emotion && !isSubmitting
                ? 'bg-gradient-to-r from-lavender-500 to-sage-500 hover:from-lavender-600 hover:to-sage-600 shadow-lg hover:shadow-xl transform hover:scale-105'
                : 'bg-gray-300 cursor-not-allowed'
              }
            `}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            whileHover={formData.emotion && !isSubmitting ? { scale: 1.02 } : {}}
            whileTap={formData.emotion && !isSubmitting ? { scale: 0.98 } : {}}
          >
            <div className="flex items-center justify-center space-x-2">
              <Save className="w-5 h-5" />
              <span>
                {isSubmitting ? 'Saving...' : 'Save Entry'}
              </span>
            </div>
          </motion.button>
        </form>
      </div>
    </div>
  );
};

export default NewEntry;