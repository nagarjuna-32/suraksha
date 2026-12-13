import React from 'react';
import { motion } from 'framer-motion';
import { cinematicContent } from '../content/cinematicContent.js';

export const House = () => (
  <section className="cinema-house">
    <span className="cinema-scene-number">06</span>
    <div className="cinema-house__story">
      <p className="cinema-label"><span /> The house</p>
      <h2>Made for the <em>everyday.</em></h2>
      <p>{cinematicContent.house.story}</p>
    </div>
    <motion.div className="cinema-house__image" initial={{ clipPath: 'inset(18% 18% 18% 18%)' }} whileInView={{ clipPath: 'inset(0% 0% 0% 0%)' }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 1.5 }}>
      <img src="https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=1400&q=85" alt="Clear bottled water" loading="lazy" />
    </motion.div>
  </section>
);
