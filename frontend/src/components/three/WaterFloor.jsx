import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export const WaterFloor = () => {
  const floor = useRef();
  useFrame((state) => {
    if (floor.current) floor.current.position.y = -2.58 + Math.sin(state.clock.elapsedTime * 0.6) * 0.012;
  });

  return (
    <mesh ref={floor} position={[0, -2.58, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[4.8, 96]} />
      <meshPhysicalMaterial
        color="#06182b"
        roughness={0.12}
        metalness={0.18}
        transparent
        opacity={0.82}
        clearcoat={1}
        clearcoatRoughness={0.08}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
};
