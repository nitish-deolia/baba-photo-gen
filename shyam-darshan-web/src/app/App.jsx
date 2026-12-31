import React from 'react';
import { useLanguage } from './LanguageProvider.jsx';
import { usePageNavigation } from './usePageNavigation.js';
import { SiteHeader } from '../components/layout/SiteHeader.jsx';
import { HomePage } from '../features/home/HomePage.jsx';
import { StudioPage } from '../features/studio/StudioPage.jsx';
import { StoryPage } from '../features/story/StoryPage.jsx';
import { usePhotoStudio } from '../features/studio/usePhotoStudio.js';
import { useStoryExport } from '../features/story/useStoryExport.js';
import { useWaterButtons } from '../hooks/useWaterButtons.js';

export function App() {
  useWaterButtons();
  const { content } = useLanguage();
  const studio = usePhotoStudio();
  const { page, openPage } = usePageNavigation(studio.setMessage);
  const story = useStoryExport({ ...studio, page });

  return (
    <div className="app">
      <SiteHeader page={page} />
      <main className="page-shell" key={page}>
        {page === 'home' && <HomePage />}
        {page === 'studio' && (
          <StudioPage
            photo={studio.photo}
            message={content.messages[studio.message] || ''}
            loadFile={studio.loadFile}
            removePhoto={studio.removePhoto}
            prepareStory={() => openPage('story')}
            editor={studio}
          />
        )}
        {page === 'story' && (
          <StoryPage
            photo={studio.photo}
            {...story}
            message={content.messages[studio.message] || ''}
          />
        )}
      </main>
      <footer className="page-footer">
        <span>{content.brand.footer}</span>
        <span>{content.brand.devotionalName}</span>
      </footer>
    </div>
  );
}
