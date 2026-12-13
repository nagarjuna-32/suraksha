import React, { useEffect, useState } from 'react';
import { CheckCircle2, Send, X } from 'lucide-react';
import { useBusiness } from '../context/BusinessContext.jsx';
import api from '../services/api.js';

const standardBottleSizes = [
  { value: '250 ML', label: '250 ML Pocket Bottle' },
  { value: '500 ML', label: '500 ML Daily Hydration' },
  { value: '1 Litre', label: '1 Litre Prime Bottle' },
  { value: '2 Litre', label: '2 Litre Family Pack' },
  { value: '5 Litre', label: '5 Litre Pantry Can' },
  { value: '20 Litre Jar', label: '20 Litre Dispenser Jar' }
];

export const EnquiryModal = ({ isOpen, onClose, initialProduct = null }) => {
  const { showToast } = useBusiness();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    bottleSize: initialProduct?.size || '1 Litre',
    estimatedQuantity: '100',
    deliveryCity: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setSubmitted(false);
    if (initialProduct?.size) {
      setFormData((current) => ({ ...current, bottleSize: initialProduct.size }));
    }
  }, [isOpen, initialProduct?.size]);

  if (!isOpen) return null;

  const bottleSizes = initialProduct?.size && !standardBottleSizes.some(({ value }) => value === initialProduct.size)
    ? [...standardBottleSizes, { value: initialProduct.size, label: initialProduct.size }]
    : standardBottleSizes;

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      await api.submitEnquiry({ ...formData, source: 'product-enquiry' });
      setSubmitted(true);
      showToast(`Thank you ${formData.name}. Your enquiry has been submitted.`, 'success');
    } catch (error) {
      showToast(error.message || 'Unable to submit your enquiry.', 'error');
    }
  };

  return (
    <div className="enquiry-backdrop">
      <section className="enquiry-modal" role="dialog" aria-modal="true" aria-labelledby="enquiry-title">
        <div className="enquiry-modal__header">
          <div>
            <p className="eyebrow eyebrow--aqua">Product enquiry</p>
            <h2 id="enquiry-title">{initialProduct?.name || 'Let’s talk water.'}</h2>
          </div>
          <button type="button" className="enquiry-modal__close" onClick={onClose} aria-label="Close enquiry">
            <X aria-hidden="true" />
          </button>
        </div>
        {submitted ? (
          <div className="enquiry-success" role="status">
            <CheckCircle2 aria-hidden="true" />
            <h3>Thank you, {formData.name}.</h3>
            <p>Your enquiry for {formData.bottleSize} is ready. The team can follow up using the details provided.</p>
            <button type="button" className="button button--dark" onClick={onClose}>Close</button>
          </div>
        ) : (
          <form className="enquiry-form" onSubmit={handleSubmit}>
            <label>
              Contact name <span aria-hidden="true">*</span>
              <input required value={formData.name} onChange={(event) => setFormData({ ...formData, name: event.target.value })} autoComplete="name" />
            </label>
            <div className="enquiry-form__row">
              <label>
                Phone <span aria-hidden="true">*</span>
                <input type="tel" required value={formData.phone} onChange={(event) => setFormData({ ...formData, phone: event.target.value })} autoComplete="tel" />
              </label>
              <label>
                Email
                <input type="email" value={formData.email} onChange={(event) => setFormData({ ...formData, email: event.target.value })} autoComplete="email" />
              </label>
            </div>
            <div className="enquiry-form__row">
              <label>
                Bottle size
                <select value={formData.bottleSize} onChange={(event) => setFormData({ ...formData, bottleSize: event.target.value })}>
                  {bottleSizes.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
                </select>
              </label>
              <label>
                Estimated units
                <input type="number" min="1" value={formData.estimatedQuantity} onChange={(event) => setFormData({ ...formData, estimatedQuantity: event.target.value })} />
              </label>
            </div>
            <label>
              Delivery city
              <input value={formData.deliveryCity} onChange={(event) => setFormData({ ...formData, deliveryCity: event.target.value })} autoComplete="address-level2" />
            </label>
            <label>
              Notes
              <textarea rows={3} value={formData.message} onChange={(event) => setFormData({ ...formData, message: event.target.value })} />
            </label>
            <button type="submit" className="button button--dark enquiry-form__submit">
              Send enquiry <Send aria-hidden="true" />
            </button>
          </form>
        )}
      </section>
    </div>
  );
};

export default EnquiryModal;
