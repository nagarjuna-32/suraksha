import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export const Particles = ({ count = 90 }) => {
  const points = useRef();
  const positions = useMemo(() => {
    const values = new Float32Array(count * 3);
    for (let index = 0; index < count; index += 1) {
      values[index * 3] = (Math.random() - 0.5) * 7;
      values[index * 3 + 1] = Math.random() * 5 - 2.5;
      values[index * 3 + 2] = (Math.random() - 0.5) * 5;
    }
    return values;
  }, [count]);

  useFrame((_, delta) => {
    if (points.current) points.current.rotation.y += delta * 0.018;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.018} color="#c7efff" transparent opacity={0.38} sizeAttenuation depthWrite={false} />
    </points>
  );
};
