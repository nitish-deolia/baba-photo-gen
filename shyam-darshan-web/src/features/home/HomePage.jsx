import React from 'react';
import { useLanguage } from '../../app/LanguageProvider.jsx';
import { DarshanArtwork } from '../../components/art/DarshanArtwork.jsx';

export function HomePage() {
  const { content } = useLanguage();
  function showSteps() {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document
      .getElementById('how-it-works')
      ?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' });
  }

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">{content.home.eyebrow}</div>
          <h1>
            {content.home.title} <em>{content.home.accent}</em>
            <br />
            {content.home.subtitle}
          </h1>
          <p>{content.home.description}</p>
          <div className="actions">
            <a className="pill primary" href="#studio">
              {content.home.open} <span aria-hidden="true">↗</span>
            </a>
            <button className="pill" onClick={showSteps}>
              {content.home.how}
            </button>
          </div>
        </div>
        <div className="hero-art">
          <DarshanArtwork />
        </div>
        <div className="hero-caption">{content.brand.devotionalName}</div>
      </section>
      <section id="how-it-works" className="steps-strip" aria-label={content.home.stepsLabel}>
        {content.home.steps.map((step, index) => (
          <div className="step-card" key={step.title}>
            <span className="step-number">{String(index + 1).padStart(2, '0')}</span>
            <div>
              <strong>{step.title}</strong>
              <small>{step.description}</small>
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
