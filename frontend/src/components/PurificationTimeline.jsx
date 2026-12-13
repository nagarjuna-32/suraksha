import React from 'react';
import { motion } from 'framer-motion';
import purificationSteps from '../data/purificationSteps.js';

export const PurificationTimeline = ({ compact = false }) => (
  <div className={`process-timeline${compact ? ' process-timeline--compact' : ''}`}>
    <motion.span
      className="process-timeline__track process-timeline__track--horizontal"
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 1.15, ease: 'easeOut' }}
      aria-hidden="true"
    />
    <motion.span
      className="process-timeline__track process-timeline__track--vertical"
      initial={{ scaleY: 0 }}
      whileInView={{ scaleY: 1 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 1.1, ease: 'easeOut' }}
      aria-hidden="true"
    />
    {purificationSteps.map((step, index) => (
      <motion.article
        key={step.step}
        className="process-timeline__item"
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.48, delay: (index % 4) * 0.07 }}
      >
        <span className="process-timeline__step">{step.step}</span>
        <div className="process-timeline__copy">
          <h3>{step.title}</h3>
          <p>{step.description}</p>
        </div>
      </motion.article>
    ))}
  </div>
);

export default PurificationTimeline;
