import React, { useEffect, useRef, useState } from 'react';

export const Cursor = () => {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const [label, setLabel] = useState('');

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return undefined;

    let frame;
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let ringX = x;
    let ringY = y;

    const move = (event) => {
      x = event.clientX;
      y = event.clientY;
      if (dotRef.current) dotRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      const target = event.target.closest('[data-cursor]');
      setLabel(target?.dataset.cursor || '');
    };

    const animate = () => {
      ringX += (x - ringX) * 0.14;
      ringY += (y - ringY) * 0.14;
      if (ringRef.current) ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      frame = requestAnimationFrame(animate);
    };

    window.addEventListener('pointermove', move, { passive: true });
    frame = requestAnimationFrame(animate);
    document.documentElement.classList.add('cinematic-cursor-active');

    return () => {
      window.removeEventListener('pointermove', move);
      cancelAnimationFrame(frame);
      document.documentElement.classList.remove('cinematic-cursor-active');
    };
  }, []);

  return (
    <>
      <div ref={dotRef} className="cinematic-cursor-dot" aria-hidden="true" />
      <div ref={ringRef} className={`cinematic-cursor-ring${label ? ' cinematic-cursor-ring--label' : ''}`} aria-hidden="true">
        {label}
      </div>
    </>
  );
};
