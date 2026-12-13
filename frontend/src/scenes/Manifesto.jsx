import React from 'react';
import { motion } from 'framer-motion';
import { cinematicContent } from '../content/cinematicContent.js';

export const Manifesto = () => (
  <section className="cinema-manifesto">
    <span className="cinema-scene-number">01</span>
    <motion.p
      initial={{ opacity: 0.22, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.35 }}
      transition={{ duration: 1.35, ease: [0.16, 1, 0.3, 1] }}
    >
      Water should feel <em>considered</em><br />
      at every turn.
    </motion.p>
    <div className="cinema-manifesto__particles" aria-hidden="true" />
  </section>
);
