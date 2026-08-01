'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import { Language } from '@/lib/languages';
import { languageManager } from '@/lib/language-manager';
import { UI_TRANSLATIONS } from '@/lib/languages';

interface LanguageContextType {
  currentLanguage: Language;
  setLanguage: (lang: Language) => void;
  getUIText: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentLanguage, setCurrentLanguagState] = useState<Language>('en');

  const setLanguage = useCallback((lang: Language) => {
    console.log('[HealthReason] Setting language to:', lang);
    languageManager.setLanguage(lang);
    setCurrentLanguagState(lang);
  }, []);

  const getUIText = useCallback((key: string): string => {
    return UI_TRANSLATIONS[currentLanguage]?.[key] || UI_TRANSLATIONS['en'][key] || key;
  }, [currentLanguage]);

  return (
    <LanguageContext.Provider value={{ currentLanguage, setLanguage, getUIText }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
};
