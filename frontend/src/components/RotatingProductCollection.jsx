import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { formatCurrency } from '../utils/formatters.js';

const getBottleShape = (size = '') => {
  const capacity = Number.parseFloat(String(size));
  if (/jar/i.test(size) || capacity >= 20) return 'jar';
  if (capacity >= 5) return 'pantry';
  if (capacity >= 2) return 'family';
  return 'bottle';
};

const BottleModel = ({ product, miniature = false }) => (
  <div
    className={`collection-bottle collection-bottle--${getBottleShape(product.size)}${miniature ? ' collection-bottle--mini' : ''}`}
    role="img"
    aria-label={`${product.name}, a stylized 3D bottle`}
  >
    <span className="collection-bottle__cap" />
    <span className="collection-bottle__neck" />
    <span className="collection-bottle__shoulder" />
    <span className="collection-bottle__body">
      <span className="collection-bottle__water">
        <span className="collection-bottle__waterline" />
      </span>
      <span className="collection-bottle__reflection" />
    </span>
    <span className="collection-bottle__base" />
  </div>
);

export const RotatingProductCollection = ({
  products,
  currency,
  reducedMotion,
  onEnquire
}) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [rotationPaused, setRotationPaused] = useState(reducedMotion);
  const [dragging, setDragging] = useState(false);
  const [transitionDirection, setTransitionDirection] = useState(1);
  const rotatorRef = useRef(null);
  const rotationRef = useRef(0);
  const dragRef = useRef(null);

  const selectedProduct = products[selectedIndex];
  const previousProduct = products[(selectedIndex - 1 + products.length) % products.length];
  const nextProduct = products[(selectedIndex + 1) % products.length];

  useEffect(() => {
    if (reducedMotion) setRotationPaused(true);
  }, [reducedMotion]);

  useEffect(() => {
    if (rotationPaused) return undefined;

    let frameId;
    let lastTimestamp = 0;
    const rotate = (timestamp) => {
      if (lastTimestamp) {
        rotationRef.current = (rotationRef.current + (timestamp - lastTimestamp) * 0.006) % 360;
        if (rotatorRef.current) {
          rotatorRef.current.style.transform = `rotateY(${rotationRef.current}deg)`;
        }
      }
      lastTimestamp = timestamp;
      frameId = window.requestAnimationFrame(rotate);
    };

    frameId = window.requestAnimationFrame(rotate);
    return () => window.cancelAnimationFrame(frameId);
  }, [rotationPaused, reducedMotion]);

  const rotateBy = (degrees) => {
    rotationRef.current += degrees;
    if (rotatorRef.current) {
      rotatorRef.current.style.transform = `rotateY(${rotationRef.current}deg)`;
    }
  };

  const changeSelection = (direction) => {
    if (products.length < 2) return;
    setTransitionDirection(direction);
    setSelectedIndex((index) => (index + direction + products.length) % products.length);
  };

  const handlePointerDown = (event) => {
    if (event.button !== 0) return;
    dragRef.current = {
      pointerId: event.pointerId,
      pointerType: event.pointerType,
      startX: event.clientX,
      x: event.clientX,
      startedAt: performance.now()
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  };

  const handlePointerMove = (event) => {
    if (!dragRef.current || dragRef.current.pointerId !== event.pointerId) return;
    rotateBy((event.clientX - dragRef.current.x) * 0.7);
    dragRef.current.x = event.clientX;
  };

  const handlePointerUp = (event) => {
    if (!dragRef.current || dragRef.current.pointerId !== event.pointerId) return;
    const { pointerType, startX, startedAt } = dragRef.current;
    const horizontalDistance = event.clientX - startX;
    dragRef.current = null;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    if (pointerType !== 'mouse' && Math.abs(horizontalDistance) > 52) {
      changeSelection(horizontalDistance < 0 ? 1 : -1);
    } else if (Math.abs(horizontalDistance) < 8 && performance.now() - startedAt < 550) {
      changeSelection(1);
    }
  };

  const handlePointerCancel = (event) => {
    if (!dragRef.current || dragRef.current.pointerId !== event.pointerId) return;
    dragRef.current = null;
    setDragging(false);
  };

  const handleStageKeyDown = (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      if (event.shiftKey) changeSelection(-1);
      else rotateBy(-12);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      if (event.shiftKey) changeSelection(1);
      else rotateBy(12);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      changeSelection(1);
    }
  };

  const handlePreviewKeyDown = (event, direction) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      changeSelection(direction);
    }
  };

  if (!selectedProduct) return null;

  return (
    <div className="collection-showcase">
      <div className="collection-showcase__stage">
        <div className="collection-showcase__spotlight" aria-hidden="true" />
        {products.length > 1 && (
          <>
            <div
              className="collection-showcase__side-product collection-showcase__side-product--previous"
              role="button"
              tabIndex={0}
              aria-label={`View ${previousProduct.name}`}
              onClick={() => changeSelection(-1)}
              onKeyDown={(event) => handlePreviewKeyDown(event, -1)}
            >
              <BottleModel product={previousProduct} miniature />
              <span>{previousProduct.size}</span>
            </div>
            <div
              className="collection-showcase__side-product collection-showcase__side-product--next"
              role="button"
              tabIndex={0}
              aria-label={`View ${nextProduct.name}`}
              onClick={() => changeSelection(1)}
              onKeyDown={(event) => handlePreviewKeyDown(event, 1)}
            >
              <BottleModel product={nextProduct} miniature />
              <span>{nextProduct.size}</span>
            </div>
          </>
        )}

        <div
          className={`collection-showcase__turntable${dragging ? ' collection-showcase__turntable--dragging' : ''}`}
          role="group"
          aria-label="Interactive 3D bottle. Tap or click to change size, swipe left or right to choose another bottle, and drag to rotate. Use arrow keys to rotate and Shift with an arrow key to change size."
          tabIndex={0}
          onKeyDown={handleStageKeyDown}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
        >
          <div className="collection-showcase__model" ref={rotatorRef}>
            <AnimatePresence mode="wait" initial={false} custom={transitionDirection}>
              <motion.div
                key={selectedProduct.id || selectedProduct.sku || selectedProduct.size}
                className="collection-showcase__model-inner"
                custom={transitionDirection}
                initial={(direction) => ({
                  opacity: 0,
                  x: direction > 0 ? 150 : -150,
                  rotateY: direction > 0 ? 58 : -58,
                  scale: 0.82
                })}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={(direction) => ({
                  opacity: 0,
                  x: direction > 0 ? -150 : 150,
                  rotateY: direction > 0 ? -58 : 58,
                  scale: 0.82
                })}
                transition={{ type: 'spring', stiffness: 95, damping: 19, mass: 0.85 }}
              >
                <BottleModel product={selectedProduct} />
              </motion.div>
            </AnimatePresence>
          </div>
          <span className="collection-showcase__shadow" aria-hidden="true" />
        </div>

        <button
          type="button"
          className="collection-showcase__rotation-toggle"
          onClick={() => setRotationPaused((paused) => !paused)}
          aria-label={rotationPaused ? 'Resume automatic rotation' : 'Pause automatic rotation'}
          aria-pressed={!rotationPaused}
        >
          {rotationPaused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
          <span>{rotationPaused ? 'Resume rotation' : 'Pause rotation'}</span>
        </button>
        {products.length > 1 && (
          <div className="collection-showcase__progress" aria-hidden="true">
            <span>{selectedProduct.size}</span>
            <div className="collection-showcase__progress-track">
              {products.map((product, index) => (
                <span
                  key={product.id || product.sku || `${product.size}-${index}`}
                  className={index === selectedIndex ? 'collection-showcase__progress-mark collection-showcase__progress-mark--active' : 'collection-showcase__progress-mark'}
                />
              ))}
            </div>
            <span>{String(selectedIndex + 1).padStart(2, '0')} / {String(products.length).padStart(2, '0')}</span>
          </div>
        )}
      </div>

      <AnimatePresence mode="wait" initial={false} custom={transitionDirection}>
        <motion.div
          key={selectedProduct.id || selectedProduct.sku || selectedProduct.size}
          className="collection-showcase__details"
          aria-live="polite"
          custom={transitionDirection}
          initial={(direction) => ({ opacity: 0, y: 12, x: direction > 0 ? 18 : -18 })}
          animate={{ opacity: 1, y: 0 }}
          exit={(direction) => ({ opacity: 0, y: -8, x: direction > 0 ? -18 : 18 })}
          transition={{ duration: 0.3, ease: 'easeOut' }}
        >
          <p className="eyebrow eyebrow--aqua">{selectedProduct.size}</p>
          <div className="collection-showcase__title-row">
            <h3>{selectedProduct.name}</h3>
            {selectedProduct.price !== undefined && selectedProduct.price !== null && selectedProduct.price !== '' && (
              <span className="collection-showcase__price">
                {formatCurrency(selectedProduct.price, currency)}
              </span>
            )}
          </div>
          <p className="collection-showcase__description">
            {selectedProduct.description || 'Product details are available on request.'}
          </p>
          <div className="collection-showcase__meta">
            {selectedProduct.caseUnits !== undefined && selectedProduct.caseUnits !== null && (
              <span>{selectedProduct.caseUnits} {selectedProduct.unit || 'units'} per case</span>
            )}
            {selectedProduct.stock !== undefined && selectedProduct.stock !== null && (
              <span className={Number(selectedProduct.stock) > 0 ? 'stock-status stock-status--available' : 'stock-status stock-status--unavailable'}>
                {Number(selectedProduct.stock) > 0 ? 'Available' : 'Currently unavailable'}
              </span>
            )}
          </div>
          <button type="button" className="button button--dark" onClick={() => onEnquire(selectedProduct)}>
            Enquire about this size <ArrowRight aria-hidden="true" />
          </button>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default RotatingProductCollection;
