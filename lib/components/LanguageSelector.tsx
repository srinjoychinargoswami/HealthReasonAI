'use client';

import React, { useState } from 'react';
import { Language, SUPPORTED_LANGUAGES } from '@/lib/languages';
import { languageManager } from '@/lib/language-manager';

interface LanguageSelectorProps {
  onLanguageChange?: (lang: Language) => void;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  onLanguageChange
}) => {
  const [selectedLang, setSelectedLang] = useState<Language>('en');
  const [isOpen, setIsOpen] = useState(false);

  const handleLanguageChange = (lang: Language) => {
    setSelectedLang(lang);
    languageManager.setLanguage(lang);

    if (onLanguageChange) {
      onLanguageChange(lang);
    }

    setIsOpen(false);
    console.log('[HealthReason] UI language changed to:', lang);
  };

  const currentConfig = SUPPORTED_LANGUAGES[selectedLang];

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      {/* Dropdown Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '8px 12px',
          backgroundColor: '#FFFFFF',
          border: '1px solid #E5E7EB',
          borderRadius: '8px',
          cursor: 'pointer',
          fontSize: '14px',
          fontWeight: '500',
          color: '#1F2937',
          transition: 'all 0.2s'
        }}
        onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#6B73FF')}
        onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#E5E7EB')}
      >
        <span style={{ fontSize: '18px' }}>🌍</span>
        <span>{currentConfig.flag}</span>
        <span style={{ fontSize: '12px', color: '#6B7280' }}>▼</span>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          style={{
            position: 'absolute',
            top: '100%',
            right: 0,
            marginTop: '8px',
            backgroundColor: '#FFFFFF',
            border: '1px solid #E5E7EB',
            borderRadius: '8px',
            boxShadow: '0 10px 15px rgba(0, 0, 0, 0.1)',
            zIndex: 1000,
            minWidth: '200px',
            maxHeight: '400px',
            overflowY: 'auto'
          }}
        >
          {Object.values(SUPPORTED_LANGUAGES).map((lang) => (
            <button
              key={lang.code}
              onClick={() => handleLanguageChange(lang.code)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '10px 12px',
                backgroundColor:
                  selectedLang === lang.code ? 'rgba(107, 115, 255, 0.1)' : '#FFFFFF',
                border: 'none',
                cursor: 'pointer',
                fontSize: '14px',
                textAlign: 'left',
                color: selectedLang === lang.code ? '#6B73FF' : '#1F2937',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                if (selectedLang !== lang.code) {
                  e.currentTarget.style.backgroundColor = '#F3F4F6';
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor =
                  selectedLang === lang.code ? 'rgba(107, 115, 255, 0.1)' : '#FFFFFF';
              }}
            >
              <span style={{ fontSize: '18px' }}>{lang.flag}</span>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontWeight: selectedLang === lang.code ? '600' : '500' }}>
                  {lang.nativeName}
                </span>
                <span style={{ fontSize: '12px', color: '#6B7280' }}>
                  {lang.name}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Close dropdown when clicking outside */}
      {isOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 999
          }}
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
};
