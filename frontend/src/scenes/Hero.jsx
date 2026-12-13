import React, { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import brandConfig from '../config/brand.js';
import { cinematicContent } from '../content/cinematicContent.js';
import { SplitText } from '../components/motion/SplitText.jsx';

const HeroBottleCanvas = lazy(() => import('../components/three/HeroBottleCanvas.jsx'));

export const Hero = ({ settings }) => (
  <section className="cinema-hero" aria-labelledby="cinema-hero-title">
    <div className="cinema-hero__light" aria-hidden="true" />
    <div className="cinema-hero__bottle" data-cursor="VIEW" aria-label="Interactive three-dimensional bottle" role="img">
      <Suspense fallback={<div className="cinema-bottle-fallback" aria-hidden="true" />}>
        <HeroBottleCanvas />
      </Suspense>
    </div>
    <motion.div className="cinema-hero__copy" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.4, delay: 2.1 }}>
      <p className="cinema-label"><span /> Pure water / distinguished</p>
      <h1 id="cinema-hero-title"><SplitText delay={2.18}>{settings?.tradeName || cinematicContent.brand}</SplitText></h1>
      <motion.p className="cinema-hero__tagline" initial={{ opacity: 0, filter: 'blur(10px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} transition={{ duration: 1.2, delay: 2.9 }}>
        {settings?.tagline || cinematicContent.tagline}
      </motion.p>
      <div className="cinema-hero__actions">
        <Link className="cinema-button" to="/products" data-cursor="VIEW"><span>Discover the collection</span></Link>
        <Link className="cinema-scroll-badge" to="/about" data-cursor="PLAY"><span>Scroll<br />to explore</span></Link>
      </div>
    </motion.div>
  </section>
);
