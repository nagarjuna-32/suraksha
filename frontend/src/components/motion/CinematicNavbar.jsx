import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import brandConfig from '../../config/brand.js';

export const CinematicNavbar = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 40);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  useEffect(() => setOpen(false), [location.pathname]);

  return (
    <>
      <header className={`cinematic-nav${scrolled ? ' cinematic-nav--scrolled' : ''}`}>
        <Link className="cinematic-nav__brand" to="/" aria-label={`${brandConfig.name} home`}>
          <span>{brandConfig.name}</span>
          <small>{brandConfig.descriptor}</small>
        </Link>
        <button
          className="cinematic-nav__menu"
          type="button"
          aria-expanded={open}
          aria-controls="cinematic-menu"
          onClick={() => setOpen((value) => !value)}
        >
          <span>{open ? 'Close' : 'Menu'}</span>
          <i aria-hidden="true" />
        </button>
      </header>
      <div id="cinematic-menu" className={`cinematic-menu${open ? ' cinematic-menu--open' : ''}`} aria-hidden={!open}>
        <nav aria-label="Full-screen navigation">
          {[
            ['The opening', '/'],
            ['Our collection', '/products'],
            ['The journey', '/about'],
            ['Begin a conversation', '/contact']
          ].map(([label, to], index) => (
            <Link key={to} to={to} tabIndex={open ? 0 : -1}>
              <small>0{index + 1}</small>
              <span>{label}</span>
            </Link>
          ))}
        </nav>
        <div className="cinematic-menu__foot">
          <span>{brandConfig.legalName}</span>
          <span>Private portal /admin/login</span>
        </div>
      </div>
    </>
  );
};
