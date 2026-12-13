import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Lock, Menu, X } from 'lucide-react';
import BrandLogo from './BrandLogo.jsx';
import brandConfig from '../config/brand.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useBusiness } from '../context/BusinessContext.jsx';

export const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { isAuthenticated, user } = useAuth();
  const { settings } = useBusiness();
  const portalPath = isAuthenticated ? '/admin/dashboard' : '/admin/login';
  const headerClassName = `site-header${scrolled ? ' site-header--scrolled' : ''}${location.pathname !== '/' ? ' site-header--inner' : ''}`;

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => setMobileMenuOpen(false), [location.pathname]);

  return (
    <header className={headerClassName}>
      <div className="site-header__inner page-shell">
        <BrandLogo />
        <nav className="site-nav" aria-label="Main navigation">
          {brandConfig.navigation.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              aria-current={location.pathname === item.to ? 'page' : undefined}
              className={location.pathname === item.to ? 'site-nav__link site-nav__link--active' : 'site-nav__link'}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="site-header__actions">
          {settings.phone && (
            <a className="site-header__phone" href={`tel:${String(settings.phone).replace(/[^\d+]/g, '')}`}>
              {settings.phone}
            </a>
          )}
          <Link className="site-header__contact" to="/contact">
            Get in touch <ArrowRight aria-hidden="true" />
          </Link>
          <Link className="site-header__portal" to={portalPath} aria-label={isAuthenticated ? `Open ${user?.role} portal` : 'Staff portal'}>
            <Lock aria-hidden="true" />
          </Link>
        </div>
        <button
          type="button"
          className="site-header__menu-button"
          onClick={() => setMobileMenuOpen((open) => !open)}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileMenuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </div>
      {mobileMenuOpen && (
        <nav className="mobile-nav" id="mobile-navigation" aria-label="Mobile navigation">
          {brandConfig.navigation.map((item) => (
            <Link key={item.to} to={item.to} aria-current={location.pathname === item.to ? 'page' : undefined}>
              {item.label}<ArrowRight aria-hidden="true" />
            </Link>
          ))}
          <Link to={portalPath} className="mobile-nav__portal">
            <Lock aria-hidden="true" /> {isAuthenticated ? `Portal (${user?.role})` : 'Staff portal'}
          </Link>
        </nav>
      )}
    </header>
  );
};

export default Navbar;
