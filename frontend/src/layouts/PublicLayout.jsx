import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion, MotionConfig } from 'framer-motion';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';

export const PublicLayout = () => {
  const location = useLocation();

  return (
    <MotionConfig reducedMotion="user">
      <div className="public-site">
        <Navbar />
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
        <Footer />
      </div>
    </MotionConfig>
  );
};

export default PublicLayout;
