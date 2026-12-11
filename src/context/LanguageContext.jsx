import { createContext, useContext, useEffect, useState } from 'react';
import { translations } from '../utils/translations';

const LANGUAGE_STORAGE_KEY = 'namma_uzhavargal_lang';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    try {
      const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (saved === 'en' || saved === 'ta') {
        return saved;
      }
    } catch {
      // Ignore storage access issues in restricted environments
    }
    return 'ta'; // Default language: Tamil
  });

  useEffect(() => {
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch {
      // Ignore storage write errors
    }
    document.documentElement.lang = language === 'ta' ? 'ta' : 'en';
  }, [language]);

  const toggleLanguage = (nextLang) => {
    if (nextLang === 'en' || nextLang === 'ta') {
      setLanguage(nextLang);
    } else {
      setLanguage((prev) => (prev === 'ta' ? 'en' : 'ta'));
    }
  };

  const t = translations[language] || translations.ta;

  return (
    <LanguageContext.Provider value={{ language, setLanguage: toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
