import React, { createContext, useContext, useEffect, useState } from 'react';
import content from '../data/content.json';

const LanguageContext = createContext(null);

function initialLanguage() {
  try {
    return localStorage.getItem('shyam-language') === 'hi' ? 'hi' : 'en';
  } catch {
    return 'en';
  }
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(initialLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem('shyam-language', language);
    } catch {
      // Language selection remains available for this session.
    }
  }, [language]);

  const translation = content.translations[language];
  const localized = translation
    ? {
        ...content,
        ...Object.fromEntries(
          Object.entries(translation).map(([key, value]) => [key, { ...content[key], ...value }])
        )
      }
    : content;

  return (
    <LanguageContext.Provider value={{ language, setLanguage, content: localized }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
