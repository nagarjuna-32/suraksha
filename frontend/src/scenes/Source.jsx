import React from 'react';
import { motion } from 'framer-motion';

export const Source = () => (
  <section className="cinema-source">
    <span className="cinema-scene-number">03</span>
    <motion.div className="cinema-source__frame" initial={{ clipPath: 'circle(10% at 50% 50%)' }} whileInView={{ clipPath: 'circle(75% at 50% 50%)' }} viewport={{ once: true, amount: 0.25 }} transition={{ duration: 1.8, ease: [0.87, 0, 0.13, 1] }}>
      <img src="https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1800&q=85" alt="Macro view of clear water" loading="lazy" />
      <div className="cinema-source__veil" />
      <div className="cinema-source__copy">
        <p className="cinema-label"><span /> The source</p>
        <h2>Clarity begins<br /><em>before</em> the bottle.</h2>
      </div>
    </motion.div>
  </section>
);
