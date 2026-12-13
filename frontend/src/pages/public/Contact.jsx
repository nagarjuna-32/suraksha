import React from 'react';
import { useBusiness } from '../../context/BusinessContext.jsx';
import { ClosingScene } from '../../scenes/Contact.jsx';

export const Contact = () => {
  const { settings } = useBusiness();
  return (
    <main className="cinematic-public cinematic-public--inner">
      <ClosingScene settings={settings} />
    </main>
  );
};

export default Contact;
