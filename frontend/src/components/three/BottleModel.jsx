import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export const BottleModel = ({ size = '1 Litre', active = true }) => {
  const group = useRef();
  const capacity = Number.parseFloat(String(size)) || 1;
  const isJar = /jar/i.test(size);
  const scale = isJar ? 1.12 : capacity >= 5 ? 0.92 : capacity >= 2 ? 0.82 : 0.72;

  const points = useMemo(() => {
    const outline = [
      [0.48, -2.1], [0.58, -1.98], [0.62, -1.65], [0.62, 0.65],
      [0.56, 1.05], [0.38, 1.38], [0.22, 1.72], [0.20, 2.25]
    ];
    return outline.map(([x, y]) => new THREE.Vector2(x, y));
  }, []);

  useFrame((state, delta) => {
    if (!group.current) return;
    const target = scale;
    group.current.scale.lerp(new THREE.Vector3(target, target, target), 1 - Math.pow(0.001, delta));
  });

  return (
    <group ref={group} scale={[scale, scale, scale]} position={[0, -0.15, 0]}>
      <mesh castShadow receiveShadow>
        <latheGeometry args={[points, 64]} />
        <meshPhysicalMaterial
          color="#d8f7ff"
          transparent
          opacity={0.42}
          transmission={0.96}
          thickness={0.24}
          roughness={0.055}
          ior={1.4}
          clearcoat={1}
          clearcoatRoughness={0.08}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, -0.42, 0]} scale={[0.98, 0.82, 0.98]}>
        <cylinderGeometry args={[0.57, 0.57, 2.9, 64, 1, true]} />
        <meshPhysicalMaterial
          color="#70cdf0"
          transparent
          opacity={0.34}
          transmission={0.45}
          thickness={0.12}
          roughness={0.12}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, 2.34, 0]} castShadow>
        <cylinderGeometry args={[0.25, 0.25, 0.18, 48]} />
        <meshPhysicalMaterial color="#9ec7cf" roughness={0.16} metalness={0.15} />
      </mesh>
      <mesh position={[0, 1.2, 0.61]} castShadow>
        <boxGeometry args={[0.78, 0.62, 0.035]} />
        <meshPhysicalMaterial color="#edf8f7" roughness={0.32} />
      </mesh>
      {active && (
        <pointLight position={[0, 1.8, 2]} distance={4} intensity={0.22} color="#6fe3ff" />
      )}
    </group>
  );
};
