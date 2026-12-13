import React, { Suspense, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Float } from '@react-three/drei';
import { BottleModel } from './BottleModel.jsx';
import { Particles } from './Particles.jsx';

const HeroBottleCanvas = () => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const element = document.querySelector('.cinema-hero__bottle');
    if (!element || !window.IntersectionObserver) return undefined;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.05 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop={visible ? 'always' : 'never'}
      camera={{ position: [0, 0.2, 7], fov: 30 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
    >
      <ambientLight intensity={0.28} />
      <directionalLight position={[3, 5, 4]} intensity={2.2} color="#f6fbff" />
      <pointLight position={[-4, 1, 3]} intensity={1.8} distance={8} color="#6fe3ff" />
      <pointLight position={[4, -2, 2]} intensity={0.7} distance={6} color="#d8c08a" />
      <Suspense fallback={null}>
        <Float speed={1.2} rotationIntensity={0.12} floatIntensity={0.36}>
          <BottleModel size="1 Litre" />
        </Float>
        <Particles count={55} />
        <ContactShadows position={[0, -2.55, 0]} opacity={0.38} scale={4.2} blur={2.8} far={3} color="#02070d" />
      </Suspense>
    </Canvas>
  );
};

export default HeroBottleCanvas;
