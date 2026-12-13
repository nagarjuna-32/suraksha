import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Droplet, Eye, Leaf, Target } from 'lucide-react';
import PurificationTimeline from '../../components/PurificationTimeline.jsx';
import brandConfig from '../../config/brand.js';

const principles = [
  {
    icon: Droplet,
    title: 'Water, first',
    copy: 'A focused collection of packaged drinking water in formats listed in the product catalog.'
  },
  {
    icon: Target,
    title: 'Clear by design',
    copy: 'Product names, capacities, descriptions, and available prices are presented directly from the catalog.'
  },
  {
    icon: Leaf,
    title: 'Considered choices',
    copy: 'Packaging and case information are shown where those details are available for a product.'
  }
];

export const About = () => (
  <div className="public-page public-page--inner">
    <section className="page-hero page-shell">
      <p className="eyebrow eyebrow--aqua">The story & the process</p>
      <h1 className="display-title">A little more about what’s inside.</h1>
      <p className="page-hero__lede">
        An introduction to {brandConfig.legalName}, our stated approach, and the stages described in our purification process.
      </p>
      <span className="page-hero__rule" />
    </section>

    <section className="about-editorial page-shell">
      <motion.div
        className="about-editorial__image"
        initial={{ opacity: 0, clipPath: 'inset(8% 8% 8% 8%)' }}
        whileInView={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.9 }}
      >
        <img
          src="https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1400&q=80"
          alt="Industrial equipment in a production environment"
          loading="lazy"
        />
        <span className="about-editorial__caption">A considered process, stage by stage</span>
      </motion.div>
      <div className="about-editorial__copy">
        <p className="eyebrow eyebrow--aqua">Our point of view</p>
        <h2 className="display-title">Clarity is a choice.</h2>
        <p className="editorial-lede">
          We believe the essentials should be easy to understand: what is available, how it is described, and how to ask a question.
        </p>
        <p className="body-copy">
          The public collection is connected to the active product catalog. The process below reflects the stages currently described for {brandConfig.name}; individual product information remains available on each product card.
        </p>
        <div className="about-editorial__quote">
          <span aria-hidden="true">“</span>
          <p>{brandConfig.tagline}</p>
        </div>
      </div>
    </section>

    <section className="principles-section">
      <div className="page-shell">
        <div className="section-heading section-heading--center">
          <p className="eyebrow eyebrow--aqua">A simple standard</p>
          <h2 className="display-title">Thoughtful at every step.</h2>
        </div>
        <div className="principles-grid">
          {principles.map(({ icon: Icon, title, copy }, index) => (
            <motion.article
              key={title}
              className="principle-card"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, delay: index * 0.08 }}
            >
              <span className="principle-card__icon"><Icon aria-hidden="true" /></span>
              <h3>{title}</h3>
              <p>{copy}</p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>

    <section id="purification-process" className="process-section page-shell">
      <div className="section-heading section-heading--center">
        <p className="eyebrow eyebrow--aqua">From source to seal</p>
        <h2 className="display-title">The purification process</h2>
        <p className="body-copy">
          The stages below are presented as described by the company; no certification or performance figures are implied.
        </p>
      </div>
      <PurificationTimeline />
    </section>

    <section className="about-vision">
      <div className="page-shell about-vision__grid">
        <div>
          <p className="eyebrow eyebrow--aqua"><Target aria-hidden="true" /> Our intention</p>
          <h2 className="display-title">Make everyday hydration feel considered.</h2>
          <p className="body-copy">
            A clear product range, thoughtful presentation, and a straightforward way to reach the team.
          </p>
        </div>
        <div className="about-vision__note">
          <Eye aria-hidden="true" />
          <p>Product availability and details can change. Please refer to the current catalog or contact the team for the latest information.</p>
        </div>
      </div>
    </section>

    <section className="section-action page-shell">
      <Link className="button button--dark" to="/products">
        Explore the collection <ArrowRight aria-hidden="true" />
      </Link>
    </section>
  </div>
);

export default About;
