import React from 'react';
import { Link } from 'react-router-dom';
import brandConfig from '../config/brand.js';

export const BrandLogo = ({ className = '', compact = false }) => (
  <Link to="/" className={`brand-lockup ${className}`} aria-label={`${brandConfig.name} home`}>
    <span className="brand-lockup__mark">
      <img src={brandConfig.logoSrc} alt="" aria-hidden="true" />
    </span>
    <span className="brand-lockup__copy">
      <span className="brand-lockup__name">{brandConfig.name}</span>
      {!compact && <span className="brand-lockup__descriptor">{brandConfig.descriptor}</span>}
    </span>
  </Link>
);

export default BrandLogo;
