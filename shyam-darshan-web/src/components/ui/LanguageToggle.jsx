import React from 'react';
import { GlassSwitch } from './GlassSwitch.jsx';
import { useLanguage } from '../../app/LanguageProvider.jsx';

export function LanguageToggle() {
  const { language, setLanguage, content } = useLanguage();
  return (
    <GlassSwitch
      className="language-switch"
      checked={language === 'hi'}
      label={content.navigation.languageLabel}
      onToggle={() => setLanguage(language === 'en' ? 'hi' : 'en')}
      first={content.navigation.english}
      second={content.navigation.hindi}
    />
  );
}
