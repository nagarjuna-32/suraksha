import React from 'react';
import { useBusiness } from '../../context/BusinessContext.jsx';
import { Manifesto } from '../../scenes/Manifesto.jsx';
import { Source } from '../../scenes/Source.jsx';
import { Journey } from '../../scenes/Journey.jsx';
import { House } from '../../scenes/House.jsx';
import { Trust } from '../../scenes/Trust.jsx';
import { ClosingScene } from '../../scenes/Contact.jsx';

export const About = () => {
  const { settings } = useBusiness();
  return (
    <main className="cinematic-public cinematic-public--inner">
      <Manifesto />
      <Source />
      <Journey />
      <Trust />
      <House />
      <ClosingScene settings={settings} />
    </main>
  );
};

export default About;
