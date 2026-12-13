import React from 'react';
import { motion } from 'framer-motion';
import { cinematicContent } from '../content/cinematicContent.js';

export const Journey = () => (
  <section className="cinema-journey">
    <span className="cinema-scene-number">04</span>
    <header>
      <p className="cinema-label"><span /> The journey</p>
      <h2>Eight stages.<br />One considered result.</h2>
    </header>
    <div className="cinema-journey__stream">
      <motion.span initial={{ scaleY: 0 }} whileInView={{ scaleY: 1 }} viewport={{ once: true, amount: 0.12 }} transition={{ duration: 2.2, ease: [0.16, 1, 0.3, 1] }} />
      {cinematicContent.journey.map((step, index) => (
        <motion.article key={step.title} initial={{ opacity: 0, x: index % 2 ? 35 : -35 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.85, delay: index * 0.025 }}>
          <small>0{index + 1}</small>
          <div><h3>{step.title}</h3><p>{step.copy}</p></div>
        </motion.article>
      ))}
    </div>
  </section>
);
