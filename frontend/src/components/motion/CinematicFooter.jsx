import React from 'react';
import { Link } from 'react-router-dom';
import brandConfig from '../../config/brand.js';

export const CinematicFooter = () => (
  <footer className="cinematic-footer">
    <div className="cinematic-footer__top">
      <div>
        <small>Suraksha / Packaged Drinking Water</small>
        <h2>{brandConfig.name}</h2>
      </div>
      <nav aria-label="Footer navigation">
        <Link to="/products">Collection</Link>
        <Link to="/about">The journey</Link>
        <Link to="/contact">Contact</Link>
        <Link to="/admin/login">Private portal</Link>
      </nav>
    </div>
    <div className="cinematic-footer__bottom">
      <span>© {new Date().getFullYear()} {brandConfig.legalName}</span>
      <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Back to top ↑</button>
    </div>
  </footer>
);
