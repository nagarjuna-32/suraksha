import React from 'react';
import brandConfig from '../config/brand.js';

export const Trust = () => (
  <section className="cinema-trust">
    <span className="cinema-scene-number">05</span>
    <header>
      <p className="cinema-label"><span /> Quality & trust</p>
      <h2>Details that hold <em>weight.</em></h2>
    </header>
    <div className="cinema-trust__grid">
      {brandConfig.certifications.map((certificate) => (
        <article key={certificate.name}>
          <small>{certificate.verified ? 'Verified' : 'Pending confirmation'}</small>
          <h3>{certificate.name}</h3>
          <p>{certificate.detail}</p>
        </article>
      ))}
    </div>
    <div className="cinema-marquee" aria-label="Quality principles">
      <div><span>Clarity</span><i /> <span>Purity</span><i /> <span>Control</span><i /> <span>Integrity</span><i /></div>
    </div>
  </section>
);
