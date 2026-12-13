import React from 'react';
import { motion } from 'framer-motion';
import { designTokens } from '../../design/tokens.js';

export const Reveal = ({ children, as: Component = 'div', className, delay = 0, distance = 28 }) => {
  const MotionComponent = motion(Component);
  return (
  <MotionComponent
    className={className}
    initial={{ opacity: 0, y: distance, filter: 'blur(8px)' }}
    whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
    viewport={{ once: true, amount: 0.18 }}
    transition={{ duration: 1.1, delay, ease: designTokens.motion.easeOut }}
  >
    {children}
  </MotionComponent>
  );
};
