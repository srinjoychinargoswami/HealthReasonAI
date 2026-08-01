'use client';

import React from 'react';
import { motion } from 'motion/react';

interface Mood {
  emoji: string;
  label: string;
  color: string;
}

const moods: Mood[] = [
  { emoji: '😊', label: 'Happy', color: '#FBBF24' },
  { emoji: '😢', label: 'Sad', color: '#60A5FA' },
  { emoji: '😠', label: 'Angry', color: '#EF4444' },
  { emoji: '😰', label: 'Anxious', color: '#FB923C' },
  { emoji: '😌', label: 'Calm', color: '#14B8A6' },
  { emoji: '😫', label: 'Stressed', color: '#FB923C' },
  { emoji: '🤔', label: 'Confused', color: '#9CA3AF' },
  { emoji: '🤩', label: 'Excited', color: '#EC4899' },
  { emoji: '😔', label: 'Lonely', color: '#6366F1' },
  { emoji: '🙏', label: 'Grateful', color: '#10B981' },
];

interface MoodSelectorProps {
  selectedMood?: string | null;
  onMoodSelect?: (mood: string) => void;
  onClear?: () => void;
}

export const MoodSelector = ({ selectedMood, onMoodSelect, onClear }: MoodSelectorProps) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '8px', paddingLeft: '4px', paddingRight: '4px' }}>
        {moods.map((mood) => (
          <motion.button
            key={mood.label}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onMoodSelect?.(mood.label)}
            style={{
              fontSize: '28px',
              padding: '8px',
              borderRadius: '12px',
              border: selectedMood === mood.label ? `2px solid ${mood.color}` : '2px solid transparent',
              backgroundColor: selectedMood === mood.label ? `${mood.color}20` : 'transparent',
              cursor: 'pointer',
              flexShrink: 0,
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '44px',
              height: '44px'
            }}
            title={mood.label}
          >
            {mood.emoji}
          </motion.button>
        ))}
      </div>
      {selectedMood && (
        <motion.button
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={onClear}
          style={{
            fontSize: '12px',
            padding: '6px 12px',
            borderRadius: '6px',
            border: 'none',
            backgroundColor: 'rgba(148, 163, 184, 0.1)',
            color: '#94A3B8',
            cursor: 'pointer',
            fontWeight: '500',
            marginLeft: '4px'
          }}
        >
          Clear mood
        </motion.button>
      )}
    </div>
  );
};
