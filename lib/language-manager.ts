// lib/language-manager.ts - Language Management System

import { Language, SUPPORTED_LANGUAGES, UI_TRANSLATIONS, SYSTEM_PROMPTS } from '@/lib/languages';

class LanguageManager {
  private currentLanguage: Language = 'en';
  private listeners: ((lang: Language) => void)[] = [];

  setLanguage(lang: Language): void {
    if (SUPPORTED_LANGUAGES[lang]) {
      this.currentLanguage = lang;
      console.log('[HealthReason] Language switched to:', lang);

      // Notify all listeners
      this.listeners.forEach(listener => listener(lang));
    } else {
      console.warn('[HealthReason] Unsupported language:', lang);
    }
  }

  getLanguage(): Language {
    return this.currentLanguage;
  }

  getSystemPrompt(): string {
    return SYSTEM_PROMPTS[this.currentLanguage];
  }

  getUIText(key: string): string {
    const translation = UI_TRANSLATIONS[this.currentLanguage]?.[key];
    if (translation) {
      return translation;
    }
    // Fallback to English if key not found
    return UI_TRANSLATIONS['en'][key] || key;
  }

  getLanguageConfig(lang: Language) {
    return SUPPORTED_LANGUAGES[lang];
  }

  getAllLanguages() {
    return Object.values(SUPPORTED_LANGUAGES);
  }

  // Subscribe to language changes
  subscribe(callback: (lang: Language) => void): () => void {
    this.listeners.push(callback);

    // Return unsubscribe function
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }
}

export const languageManager = new LanguageManager();
