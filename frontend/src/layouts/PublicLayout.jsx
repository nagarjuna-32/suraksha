import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion, MotionConfig } from 'framer-motion';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import { CinematicNavbar } from '../components/motion/CinematicNavbar.jsx';
import { CinematicFooter } from '../components/motion/CinematicFooter.jsx';
import { ScrollProgress } from '../components/motion/ScrollProgress.jsx';
import { Cursor } from '../components/motion/Cursor.jsx';
import { GrainOverlay } from '../components/motion/GrainOverlay.jsx';
import { useLenis } from '../hooks/useLenis.js';

export const PublicLayout = () => {
  const location = useLocation();
  useLenis();

  return (
    <MotionConfig reducedMotion="user">
      <div className="public-site">
        <GrainOverlay />
        <Cursor />
        <ScrollProgress />
        <CinematicNavbar />
        <main className="public-site__main">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28 }}
          >
            <Outlet />
          </motion.div>
        </main>
        <CinematicFooter />
      </div>
    </MotionConfig>
  );
};

export default PublicLayout;
