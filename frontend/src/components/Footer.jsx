import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, MapPin, Phone, Mail } from 'lucide-react';
import BrandLogo from './BrandLogo.jsx';
import brandConfig from '../config/brand.js';
import { useBusiness } from '../context/BusinessContext.jsx';

export const Footer = () => {
  const { settings } = useBusiness();
  const address = [settings.address, settings.city, settings.state, settings.pincode].filter(Boolean).join(', ');
  const mapUrl = address ? `https://maps.google.com/?q=${encodeURIComponent(address)}` : '';
  const socialLinks = Object.entries(settings.socialLinks || {}).filter(([, url]) => Boolean(url));

  return (
    <footer className="site-footer">
      <div className="page-shell">
        <div className="site-footer__main">
          <div className="site-footer__brand">
            <BrandLogo />
            <p>{settings.tagline || brandConfig.tagline}</p>
            <span className="site-footer__aside">A considered collection for everyday hydration.</span>
          </div>
          <div className="site-footer__column">
            <h2>Explore</h2>
            {brandConfig.navigation.map((item) => (
              <Link key={item.to} to={item.to}>{item.label}</Link>
            ))}
          </div>
          <div className="site-footer__column site-footer__contact">
            <h2>Contact</h2>
            {settings.phone && <a href={`tel:${String(settings.phone).replace(/[^\d+]/g, '')}`}><Phone aria-hidden="true" />{settings.phone}</a>}
            {settings.email && <a href={`mailto:${settings.email}`}><Mail aria-hidden="true" />{settings.email}</a>}
            {address && (
              <span className="site-footer__address"><MapPin aria-hidden="true" />{address}</span>
            )}
            {mapUrl && (
              <a href={mapUrl} target="_blank" rel="noreferrer" className="site-footer__map">
                Open in Google Maps <ArrowUpRight aria-hidden="true" />
              </a>
            )}
          </div>
          {socialLinks.length > 0 && (
            <div className="site-footer__column">
              <h2>Follow along</h2>
              {socialLinks.map(([name, url]) => (
                <a key={name} href={url} target="_blank" rel="noreferrer">{name}<ArrowUpRight aria-hidden="true" /></a>
              ))}
            </div>
          )}
        </div>
        <div className="site-footer__bottom">
          <span>© {new Date().getFullYear()} {brandConfig.legalName}</span>
          <Link to="/admin/login">Staff & operations portal <ArrowUpRight aria-hidden="true" /></Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
