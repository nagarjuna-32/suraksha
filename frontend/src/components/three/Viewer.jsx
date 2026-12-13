import React, { lazy, Suspense, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { BottleModel } from './BottleModel.jsx';
import { Particles } from './Particles.jsx';
import { WaterFloor } from './WaterFloor.jsx';
import { formatCurrency } from '../../utils/formatters.js';

export const Viewer = ({ products = [], initialIndex = 0, currency = '₹', onClose, onEnquire }) => {
  const [active, setActive] = useState(initialIndex);
  const [autoRotate, setAutoRotate] = useState(true);
  const controls = useRef();
  const rotateTimeout = useRef();
  const product = products[active] || products[0];
  if (!product) return null;

  const pauseForInteraction = () => {
    setAutoRotate(false);
    window.clearTimeout(rotateTimeout.current);
  };

  const resumeAfterInteraction = () => {
    window.clearTimeout(rotateTimeout.current);
    rotateTimeout.current = window.setTimeout(() => setAutoRotate(true), 3000);
  };

  return (
    <div className="cinema-viewer" role="dialog" aria-modal="true" aria-label={`3D viewer for ${product.name}`}>
      <button className="cinema-viewer__close" type="button" onClick={onClose} aria-label="Close 3D viewer">
        Close <span>×</span>
      </button>
      <div className="cinema-viewer__scene">
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 0.15, 7.2], fov: 32 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          onDoubleClick={() => controls.current?.reset()}
        >
          <color attach="background" args={['#02070d']} />
          <fog attach="fog" args={['#02070d', 7, 13]} />
          <ambientLight intensity={0.32} />
          <directionalLight position={[3, 6, 5]} intensity={2.4} color="#f6fbff" castShadow />
          <pointLight position={[-4, 1, 3]} intensity={2.2} distance={9} color="#6fe3ff" />
          <pointLight position={[4, -2, 2]} intensity={0.8} distance={7} color="#d8c08a" />
          <Suspense fallback={null}>
            <BottleModel size={product.size} active />
            <Particles count={110} />
            <WaterFloor />
            <EffectComposer multisampling={0}>
              <Bloom luminanceThreshold={0.64} luminanceSmoothing={0.7} intensity={0.5} mipmapBlur />
            </EffectComposer>
          </Suspense>
          <OrbitControls
            ref={controls}
            makeDefault
            enablePan={false}
            minDistance={4.8}
            maxDistance={9}
            minPolarAngle={Math.PI * 0.38}
            maxPolarAngle={Math.PI * 0.62}
            autoRotate={autoRotate}
            autoRotateSpeed={0.32}
            dampingFactor={0.06}
            enableDamping
            onStart={pauseForInteraction}
            onEnd={resumeAfterInteraction}
          />
        </Canvas>
      </div>
      <aside className="cinema-viewer__panel">
        <p className="cinema-label"><span /> 3D experience</p>
        <h2>{product.name}</h2>
        <div className="cinema-viewer__size"><span>{product.size}</span><strong>{formatCurrency(product.price, currency)}</strong></div>
        <p>{product.description || 'A distinct format in the collection.'}</p>
        <dl>
          <div><dt>Packaging</dt><dd>{product.unit || 'Bottle'}</dd></div>
          {product.caseUnits && <div><dt>Case</dt><dd>{product.caseUnits} units</dd></div>}
          <div><dt>Purity notes</dt><dd>Details supplied by the business</dd></div>
        </dl>
        <button className="cinema-button" type="button" onClick={() => onEnquire(product)}><span>Order on WhatsApp</span></button>
        <div className="cinema-viewer__switcher" aria-label="Choose bottle size">
          {products.map((item, index) => (
            <button key={item.id || item.sku} type="button" className={index === active ? 'active' : ''} onClick={() => setActive(index)}>
              {item.size}
            </button>
          ))}
        </div>
      </aside>
      <div className="cinema-viewer__hint">Drag to rotate · Scroll to zoom · Double click to reset</div>
    </div>
  );
};

export default Viewer;
