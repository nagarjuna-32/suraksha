import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { useBusiness } from '../../context/BusinessContext.jsx';
import brandConfig from '../../config/brand.js';
import api from '../../services/api.js';

const phoneLink = (value) => `tel:${String(value || '').replace(/[^\d+]/g, '')}`;

export const Contact = () => {
  const { settings, showToast } = useBusiness();
  const [formData, setFormData] = useState({
    name: '',
    companyName: '',
    phone: '',
    email: '',
    bottleSize: '1 Litre',
    monthlyVolume: '500 - 2,000 Units / month',
    deliveryAddress: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const bottleSizes = ['250 ML', '500 ML', '1 Litre', '2 Litre', '5 Litre', '20 Litre Jar'];
  const volumeTiers = ['Sample Evaluation Pack', '100 - 500 Units / month', '500 - 2,000 Units / month', '2,000 - 10,000 Units / month'];
  const address = [settings.address, settings.city, settings.state, settings.pincode].filter(Boolean).join(', ');
  const mapUrl = address ? `https://maps.google.com/?q=${encodeURIComponent(address)}` : '';
  const whatsappNumber = String(settings.phone || '').replace(/\D/g, '');
  const socialLinks = Object.entries(settings.socialLinks || {}).filter(([, url]) => Boolean(url));

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      await api.submitEnquiry({ ...formData, source: 'contact-page' });
      setSubmitted(true);
      showToast(`Thank you ${formData.name}. Your enquiry has been submitted.`, 'success');
    } catch (error) {
      showToast(error.message || 'Unable to submit your enquiry.', 'error');
    }
  };

  return (
    <div className="public-page public-page--inner">
      <section className="page-hero page-shell">
        <p className="eyebrow eyebrow--aqua">We’re listening</p>
        <h1 className="display-title">Let’s begin a conversation.</h1>
        <p className="page-hero__lede">Product questions, supply enquiries, and everything in between.</p>
        <span className="page-hero__rule" />
      </section>

      <section className="page-shell contact-layout">
        <aside className="contact-details">
          <p className="eyebrow eyebrow--aqua">Reach the team</p>
          <h2 className="display-title">Here when you need us.</h2>
          <p className="body-copy">Use the contact details configured for the business or send a note using the form.</p>

          <div className="contact-details__list">
            {settings.phone && (
              <a className="contact-detail" href={phoneLink(settings.phone)}>
                <span className="contact-detail__icon"><Phone aria-hidden="true" /></span>
                <span><small>Phone</small><strong>{settings.phone}</strong></span>
                <ArrowRight aria-hidden="true" />
              </a>
            )}
            {settings.secondaryPhone && (
              <a className="contact-detail" href={phoneLink(settings.secondaryPhone)}>
                <span className="contact-detail__icon"><Phone aria-hidden="true" /></span>
                <span><small>Additional line</small><strong>{settings.secondaryPhone}</strong></span>
                <ArrowRight aria-hidden="true" />
              </a>
            )}
            {settings.email && (
              <a className="contact-detail" href={`mailto:${settings.email}`}>
                <span className="contact-detail__icon"><Mail aria-hidden="true" /></span>
                <span><small>Email</small><strong>{settings.email}</strong></span>
                <ArrowRight aria-hidden="true" />
              </a>
            )}
            {address && (
              <div className="contact-detail contact-detail--address">
                <span className="contact-detail__icon"><MapPin aria-hidden="true" /></span>
                <span><small>Address</small><strong>{address}</strong></span>
              </div>
            )}
          </div>

          <div className="contact-map">
            <div className="contact-map__pattern" aria-hidden="true" />
            <MapPin aria-hidden="true" />
            <p>{address || 'Business address not configured'}</p>
            {mapUrl && (
              <a href={mapUrl} target="_blank" rel="noreferrer">
                Open in Google Maps <ArrowRight aria-hidden="true" />
              </a>
            )}
          </div>

          {whatsappNumber && (
            <a
              className="button button--whatsapp"
              href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`Hello ${brandConfig.name}, I would like to enquire.`)}`}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle aria-hidden="true" /> Message on WhatsApp
            </a>
          )}

          {socialLinks.length > 0 && (
            <div className="contact-socials">
              <span className="eyebrow eyebrow--aqua">Follow along</span>
              {socialLinks.map(([name, url]) => (
                <a key={name} href={url} target="_blank" rel="noreferrer">{name}</a>
              ))}
            </div>
          )}
        </aside>

        <div className="contact-form-card">
          {submitted ? (
            <div className="contact-success" role="status">
              <CheckCircle2 aria-hidden="true" />
              <p className="eyebrow eyebrow--aqua">Thank you</p>
              <h2>Your note is ready.</h2>
              <p>Thank you, {formData.name}. The team can follow up using the contact details you provided.</p>
              <button type="button" className="text-link" onClick={() => setSubmitted(false)}>
                Send another enquiry <ArrowRight aria-hidden="true" />
              </button>
            </div>
          ) : (
            <>
              <p className="eyebrow eyebrow--aqua">A note to our team</p>
              <h2>Tell us what you need.</h2>
              <p className="body-copy">Share a few details and we’ll be ready for the conversation.</p>
              <form className="contact-form" onSubmit={handleSubmit}>
                <label>
                  Your name <span aria-hidden="true">*</span>
                  <input required value={formData.name} onChange={(event) => setFormData({ ...formData, name: event.target.value })} autoComplete="name" />
                </label>
                <label>
                  Company or organisation
                  <input value={formData.companyName} onChange={(event) => setFormData({ ...formData, companyName: event.target.value })} autoComplete="organization" />
                </label>
                <div className="contact-form__row">
                  <label>
                    Phone <span aria-hidden="true">*</span>
                    <input type="tel" required value={formData.phone} onChange={(event) => setFormData({ ...formData, phone: event.target.value })} autoComplete="tel" />
                  </label>
                  <label>
                    Email <span aria-hidden="true">*</span>
                    <input type="email" required value={formData.email} onChange={(event) => setFormData({ ...formData, email: event.target.value })} autoComplete="email" />
                  </label>
                </div>
                <div className="contact-form__row">
                  <label>
                    Bottle size
                    <select value={formData.bottleSize} onChange={(event) => setFormData({ ...formData, bottleSize: event.target.value })}>
                      {bottleSizes.map((size) => <option key={size} value={size}>{size}</option>)}
                    </select>
                  </label>
                  <label>
                    Estimated monthly volume
                    <select value={formData.monthlyVolume} onChange={(event) => setFormData({ ...formData, monthlyVolume: event.target.value })}>
                      {volumeTiers.map((tier) => <option key={tier} value={tier}>{tier}</option>)}
                    </select>
                  </label>
                </div>
                <label>
                  Delivery location
                  <input value={formData.deliveryAddress} onChange={(event) => setFormData({ ...formData, deliveryAddress: event.target.value })} autoComplete="street-address" />
                </label>
                <label>
                  Your message
                  <textarea rows={4} value={formData.message} onChange={(event) => setFormData({ ...formData, message: event.target.value })} />
                </label>
                <button className="button button--dark contact-form__submit" type="submit">
                  Send an enquiry <Send aria-hidden="true" />
                </button>
              </form>
            </>
          )}
        </div>
      </section>

      <section className="contact-closing page-shell">
        <span>{brandConfig.name}</span>
        <p>{settings.tagline || brandConfig.tagline}</p>
        <Link to="/products" className="text-link">Explore the collection <ArrowRight aria-hidden="true" /></Link>
      </section>
    </div>
  );
};

export default Contact;
