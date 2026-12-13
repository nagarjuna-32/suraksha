import React, { useEffect, useState } from 'react';
import brandConfig from '../config/brand.js';

export const Preloader = () => {
  const [progress, setProgress] = useState(0);
  const [hidden, setHidden] = useState(() => sessionStorage.getItem('cinema-intro') === 'seen');

  useEffect(() => {
    if (hidden) return undefined;
    let frame;
    const started = performance.now();
    const tick = (now) => {
      const value = Math.min(100, Math.round(((now - started) / 2200) * 100));
      setProgress(value);
      if (value < 100) {
        frame = requestAnimationFrame(tick);
      } else {
        sessionStorage.setItem('cinema-intro', 'seen');
        window.setTimeout(() => setHidden(true), 380);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [hidden]);

  if (hidden) return null;
  return (
    <div className="cinematic-preloader" role="status" aria-label={`Loading ${brandConfig.name}`}>
      <div className="cinematic-preloader__bar" />
      <div className="cinematic-preloader__drop" />
      <div className="cinematic-preloader__brand">{brandConfig.name}</div>
      <div className="cinematic-preloader__count">{String(progress).padStart(3, '0')}<small>%</small></div>
      <button type="button" onClick={() => {
        sessionStorage.setItem('cinema-intro', 'seen');
        setHidden(true);
      }}>Skip</button>
      <i aria-hidden="true" />
    </div>
  );
};
