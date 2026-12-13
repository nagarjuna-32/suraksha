import React, { lazy, Suspense, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { formatCurrency } from '../utils/formatters.js';

const Viewer = lazy(() => import('../components/three/Viewer.jsx'));

export const Collection = ({ products, currency, onEnquire }) => {
  const [active, setActive] = useState(0);
  const [viewerOpen, setViewerOpen] = useState(false);
  const viewerIndex = useMemo(() => active, [active]);
  if (!products?.length) return <section className="cinema-collection"><p className="cinema-loading">The collection is resting.</p></section>;
  const product = products[active];

  return (
    <section className="cinema-collection" id="collection">
      <div className="cinema-collection__ghost" aria-hidden="true">{product.size?.replace(/[^0-9]/g, '') || '0'}</div>
      <span className="cinema-scene-number">02</span>
      <div className="cinema-collection__stage">
        <div className="cinema-collection__spotlight" />
        <AnimatePresence mode="wait">
          <motion.div
            key={product.id || product.sku}
            className="cinema-procedural-bottle"
            initial={{ opacity: 0, y: 90, scale: 0.86 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -50, scale: 1.04 }}
            transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
            data-cursor="DRAG"
          >
            <span className="cinema-procedural-bottle__cap" />
            <span className="cinema-procedural-bottle__neck" />
            <span className="cinema-procedural-bottle__body">
              <b>{product.size}</b>
              <i>{product.name}</i>
            </span>
          </motion.div>
        </AnimatePresence>
        <div className="cinema-collection__floor" />
      </div>
      <motion.div className="cinema-collection__details" key={`copy-${product.id}`} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.22 }}>
        <p className="cinema-label"><span /> Collection / 0{active + 1}</p>
        <h2>{product.name}</h2>
        <p>{product.description || 'A distinct format in the collection.'}</p>
        <div className="cinema-collection__meta">
          <strong>{formatCurrency(product.price, currency)}</strong>
          <span>{product.size}</span>
        </div>
        <button type="button" className="cinema-button" onClick={() => onEnquire(product)}><span>Enquire</span></button>
        <button type="button" className="cinema-viewer-link" onClick={() => setViewerOpen(true)}>Experience in 3D ↗</button>
      </motion.div>
      <div className="cinema-collection__rail" aria-label="Choose a product">
        {products.map((item, index) => (
          <button type="button" key={item.id || item.sku} className={index === active ? 'active' : ''} onClick={() => setActive(index)}>
            <span>0{index + 1}</span>{item.size}
          </button>
        ))}
      </div>
      {viewerOpen && (
        <Suspense fallback={<div className="cinema-viewer cinema-viewer--loading">Preparing 3D view…</div>}>
          <Viewer
            products={products}
            initialIndex={viewerIndex}
            currency={currency}
            onClose={() => setViewerOpen(false)}
            onEnquire={(item) => {
              setViewerOpen(false);
              onEnquire(item);
            }}
          />
        </Suspense>
      )}
    </section>
  );
};
