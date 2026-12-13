import React, { useState } from 'react';
import api from '../services/api.js';
import brandConfig from '../config/brand.js';

export const ClosingScene = ({ settings }) => {
  const [form, setForm] = useState({ name: '', phone: '', message: '' });
  const [sent, setSent] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    try {
      await api.submitEnquiry({ ...form, source: 'cinematic-contact' });
      setSent(true);
    } catch (error) {
      alert(error.message || 'Unable to submit your enquiry.');
    }
  };

  return (
    <section className="cinema-contact">
      <span className="cinema-scene-number">07</span>
      <div className="cinema-contact__ripple" aria-hidden="true" />
      <header>
        <p className="cinema-label"><span /> Begin a conversation</p>
        <h2>Let’s talk.</h2>
      </header>
      {sent ? (
        <div className="cinema-contact__success" role="status"><span>Thank you.</span><p>Your enquiry has been received.</p></div>
      ) : (
        <form onSubmit={submit}>
          <label><span>Name</span><input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
          <label><span>Phone</span><input required type="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></label>
          <label><span>Message</span><textarea rows={2} value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} /></label>
          <button className="cinema-button" type="submit"><span>Send enquiry</span></button>
        </form>
      )}
      <div className="cinema-contact__details">
        {settings?.phone && <a href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`}>{settings.phone}</a>}
        {settings?.email && <a href={`mailto:${settings.email}`}>{settings.email}</a>}
        <span>{[settings?.address, settings?.city, settings?.pincode].filter(Boolean).join(', ') || brandConfig.contact.address}</span>
      </div>
    </section>
  );
};
