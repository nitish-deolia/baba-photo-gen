import React from 'react';

export function PageHeading({ back, destination, eyebrow, title, accent, description }) {
  return (
    <>
      <a className="back-link" href={destination}>
        <span aria-hidden="true">←</span> {back}
      </a>
      <div className="eyebrow">{eyebrow}</div>
      <h1>
        {title} <em>{accent}</em>
      </h1>
      <p className="lead">{description}</p>
    </>
  );
}
