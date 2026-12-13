import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  Check,
  ChevronRight,
  Droplet,
  FlaskConical,
  Leaf,
  MessageCircle,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import api from '../../services/api.js';
import BrandLogo from '../../components/BrandLogo.jsx';
import EnquiryModal from '../../components/EnquiryModal.jsx';
import PurificationTimeline from '../../components/PurificationTimeline.jsx';
import RotatingProductCollection from '../../components/RotatingProductCollection.jsx';
import brandConfig from '../../config/brand.js';
import { useBusiness } from '../../context/BusinessContext.jsx';
import { sortProductsByCapacity } from '../../utils/products.js';

const wordReveal = {
  hidden: { opacity: 0, y: '0.5em' },
  visible: (index) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: index * 0.045, ease: [0.2, 0.7, 0.2, 1] }
  })
};

export const Home = () => {
  const { settings } = useBusiness();
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroImageY = useTransform(scrollYProgress, [0, 1], ['0%', '16%']);
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotionPreference = (event) => setPrefersReducedMotion(event.matches);
    setPrefersReducedMotion(motionPreference.matches);
    motionPreference.addEventListener('change', updateMotionPreference);
    return () => motionPreference.removeEventListener('change', updateMotionPreference);
  }, []);

  useEffect(() => {
    let active = true;
    api.getProducts({ activeOnly: 'true' })
      .then((data) => {
        if (active) setProducts(sortProductsByCapacity(data));
      })
      .catch((error) => {
        if (!active) return;
        console.error('Failed to load homepage products from API:', error);
        setProductsError(error.message || 'The collection could not be loaded.');
      })
      .finally(() => {
        if (active) setProductsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const openEnquiry = (product = null) => {
    setSelectedProduct(product);
    setEnquiryOpen(true);
  };

  const introduction = 'A considered approach to everyday hydration.';
  const whatsappNumber = String(settings.phone || '').replace(/\D/g, '');

  return (
    <div className="public-page">
      <section ref={heroRef} className="home-hero">
        <motion.div
          className="home-hero__image"
          style={{
            y: prefersReducedMotion ? 0 : heroImageY,
            backgroundImage: "url('https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=2400&q=85')"
          }}
          aria-hidden="true"
        />
        <div className="home-hero__veil" />
        <div className="home-hero__content page-shell">
          <motion.p
            className="eyebrow eyebrow--light"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
          >
            <Sparkles aria-hidden="true" /> A quieter kind of clarity
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.12 }}
          >
            {brandConfig.name}
          </motion.h1>
          <motion.p
            className="home-hero__tagline"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.25 }}
          >
            {settings.tagline || brandConfig.tagline}
          </motion.p>
          <motion.p
            className="home-hero__intro"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.4 }}
          >
            Water, thoughtfully presented. Find the format that fits your day.
          </motion.p>
          <motion.div
            className="home-hero__actions"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.52 }}
          >
            <a className="button button--light" href="#collection">
              Discover the collection <ArrowRight aria-hidden="true" />
            </a>
            <Link className="button button--outline" to="/about">Our approach</Link>
          </motion.div>
        </div>
        <a className="home-hero__scroll" href="#introduction" aria-label="Scroll to discover">
          <span>Scroll to discover</span>
          <ArrowDown aria-hidden="true" />
        </a>
        <span className="home-hero__index" aria-hidden="true">01 / 04</span>
      </section>

      <section id="introduction" className="editorial-section page-shell">
        <motion.div
          className="editorial-section__image"
          initial={{ opacity: 0, clipPath: 'inset(10% 10% 10% 10%)' }}
          whileInView={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.9 }}
        >
          <img
            src="https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=1200&q=80"
            alt="Clear water in natural light"
            loading="lazy"
          />
          <span className="editorial-section__image-note">A moment of clarity</span>
        </motion.div>
        <div className="editorial-section__copy">
          <p className="eyebrow eyebrow--aqua">The {brandConfig.name} perspective</p>
          <h2 className="editorial-title">
            {introduction.split(' ').map((word, index) => (
              <motion.span
                key={`${word}-${index}`}
                custom={index}
                variants={wordReveal}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.7 }}
              >
                {word}{' '}
              </motion.span>
            ))}
          </h2>
          <p className="editorial-lede">
            {brandConfig.legalName} brings together a carefully curated collection and a clear view of the process behind it.
          </p>
          <p className="body-copy">
            Explore the available formats, learn how water moves through the stated purification stages, and contact the team when you are ready.
          </p>
          <Link className="text-link" to="/about">
            Read our story <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section id="collection" className="collection-section">
        <div className="page-shell">
          <div className="section-heading section-heading--split collection-section__heading">
            <div>
              <p className="eyebrow eyebrow--aqua">Made for different moments</p>
              <h2 className="display-title">DISCOVER OUR COLLECTION</h2>
            </div>
            <p className="body-copy">
              Tap a bottle to select it, swipe to browse sizes, or drag to explore its 3D form.
            </p>
          </div>

          {productsLoading ? (
            <div className="collection-message" role="status">Loading the collection…</div>
          ) : productsError ? (
            <div className="collection-message collection-message--error" role="alert">{productsError}</div>
          ) : products.length === 0 ? (
            <div className="collection-message">There are no active products to display at the moment.</div>
          ) : (
            <RotatingProductCollection
              products={products}
              currency={settings.currency}
              reducedMotion={prefersReducedMotion}
              onEnquire={openEnquiry}
            />
          )}

          <div className="collection-footer">
            <span>Product information is supplied by the catalog.</span>
            <Link className="text-link" to="/products">
              View all products <ArrowRight aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="water-section">
        <div className="water-section__image" aria-hidden="true" />
        <div className="water-section__ripple" aria-hidden="true" />
        <div className="page-shell water-section__content">
          <p className="eyebrow eyebrow--light">Water, considered</p>
          <h2>MORE THAN<br />JUST WATER.</h2>
          <p>
            A closer look at the process, the materials, and the care behind every format.
          </p>
          <Link className="button button--light" to="/about">
            Explore our process <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="process-section page-shell">
        <div className="section-heading section-heading--center">
          <p className="eyebrow eyebrow--aqua">From source to seal</p>
          <h2 className="display-title">A process in eight stages</h2>
          <p className="body-copy">The purification sequence described by the company, presented step by step.</p>
        </div>
        <PurificationTimeline compact />
        <div className="section-action">
          <Link className="text-link" to="/about">
            See the full process <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="trust-section">
        <div className="page-shell">
          <div className="section-heading section-heading--center">
            <p className="eyebrow eyebrow--aqua">Quality & trust</p>
            <h2 className="display-title">The details matter.</h2>
            <p className="body-copy">
              Useful information should be easy to find and grounded in what is currently available.
            </p>
          </div>
          <div className="trust-grid">
            <article className="trust-card">
              <Droplet aria-hidden="true" />
              <h3>Catalog-led product details</h3>
              <p>Product descriptions, size, price, packaging, and availability are shown where provided by the active catalog.</p>
            </article>
            <article className="trust-card">
              <FlaskConical aria-hidden="true" />
              <h3>A process you can follow</h3>
              <p>The purification stages currently described by the company are presented in a clear, readable sequence.</p>
            </article>
            <article className="trust-card">
              <Leaf aria-hidden="true" />
              <h3>Claims kept in context</h3>
              <p>No unverified certification badges or operational statistics are presented as proof points.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="story-section">
        <div className="story-section__image" role="img" aria-label="Water bottling equipment" />
        <div className="story-section__copy">
          <p className="eyebrow eyebrow--aqua">A clear point of view</p>
          <h2 className="display-title">Made to feel simple.<br />Made to be understood.</h2>
          <p className="body-copy">
            Good design leaves room for what matters. Our public collection keeps product information close, makes the process easier to follow, and gives every enquiry a direct next step.
          </p>
          <div className="story-section__principles">
            <span><Check aria-hidden="true" /> A considered range</span>
            <span><Check aria-hidden="true" /> Clear product details</span>
            <span><Check aria-hidden="true" /> A direct line to the team</span>
          </div>
          <Link className="text-link" to="/contact">
            Speak with our team <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="contact-banner">
        <div className="contact-banner__glow" aria-hidden="true" />
        <div className="page-shell contact-banner__content">
          <p className="eyebrow eyebrow--light">A conversation starts here</p>
          <h2>EXPERIENCE THE PURITY.</h2>
          <p>For product questions, supply enquiries, or simply to learn more, we’re here to help.</p>
          <div className="contact-banner__actions">
            {whatsappNumber && (
              <a
                className="button button--light"
                href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`Hello ${brandConfig.name}, I would like to enquire about your products.`)}`}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle aria-hidden="true" /> WhatsApp
              </a>
            )}
            <Link className="button button--outline" to="/contact">
              Contact the team <ArrowRight aria-hidden="true" />
            </Link>
          </div>
          <span className="contact-banner__note"><ShieldCheck aria-hidden="true" /> Product details from the active catalog</span>
        </div>
      </section>

      <AnimatePresence>
        {enquiryOpen && (
          <EnquiryModal
            isOpen={enquiryOpen}
            onClose={() => setEnquiryOpen(false)}
            initialProduct={selectedProduct}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Home;
