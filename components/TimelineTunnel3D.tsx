'use client';

import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const GATE_COUNT = 10;
const GATE_SPACING = 3.2;
const PARTICLE_COUNT = 220;

interface TimelineTunnel3DProps {
  accentColorRef: MutableRefObject<THREE.Color>;
  scrollProgressRef: MutableRefObject<number>;
}

function createGateGeometry(width: number, height: number, radius: number): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;
  shape.moveTo(-hw + radius, -hh);
  shape.lineTo(hw - radius, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + radius);
  shape.lineTo(hw, hh - radius);
  shape.quadraticCurveTo(hw, hh, hw - radius, hh);
  shape.lineTo(-hw + radius, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - radius);
  shape.lineTo(-hw, -hh + radius);
  shape.quadraticCurveTo(-hw, -hh, -hw + radius, -hh);
  const points = shape.getPoints(48);
  return new THREE.BufferGeometry().setFromPoints(points);
}

export default function TimelineTunnel3D({
  accentColorRef,
  scrollProgressRef,
}: TimelineTunnel3DProps) {
  const gatesGroupRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.Points>(null);
  const particleMatRef = useRef<THREE.PointsMaterial>(null);

  const gateGeo = useMemo(() => createGateGeometry(11.6, 6.8, 0.55), []);
  const gateItems = useMemo(() => {
    return Array.from({ length: GATE_COUNT }, () => {
      const material = new THREE.LineBasicMaterial({
        color: '#a78bfa',
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
      });
      const object = new THREE.LineLoop(gateGeo, material);
      return { object, material };
    });
  }, [gateGeo]);

  // Precomputed floating cinema dust/bokeh motes
  const particlePositions = useMemo(() => {
    const arr = new Float32Array(PARTICLE_COUNT * 3);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      // Pseudo-random deterministic distribution for crisp consistency
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 24634.6345;
      const s3 = Math.sin(i * 39.425) * 19384.2211;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);
      arr[i * 3] = (r1 - 0.5) * 18;
      arr[i * 3 + 1] = (r2 - 0.5) * 10;
      arr[i * 3 + 2] = -18 + r3 * 26;
    }
    return arr;
  }, []);

  const particleGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    return g;
  }, [particlePositions]);

  useEffect(() => {
    return () => {
      gateGeo.dispose();
      particleGeo.dispose();
      gateItems.forEach((item) => item.material.dispose());
    };
  }, [gateGeo, particleGeo, gateItems]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const offset = scrollProgressRef.current;
    const t = state.clock.elapsedTime;
    const accent = accentColorRef.current;

    // Recycle aperture gates smoothly forward along Z as the user scrolls through the timeline
    const scrollTravel = offset * 28.0 + t * 0.28;
    const totalDepth = GATE_COUNT * GATE_SPACING;

    if (gatesGroupRef.current) {
      gatesGroupRef.current.children.forEach((child, idx) => {
        const rawZ = -idx * GATE_SPACING + scrollTravel;
        const wrappedZ = ((rawZ % totalDepth) + totalDepth) % totalDepth;
        const zPos = wrappedZ - totalDepth + 7.5;
        child.position.z = zPos;

        const mat = gateItems[idx]?.material;
        if (mat) {
          // Soft fade in from deep distance and fade out before clipping camera
          const distNorm = THREE.MathUtils.clamp((zPos + totalDepth - 7.5) / totalDepth, 0, 1);
          const nearFade = THREE.MathUtils.clamp((7.2 - zPos) / 4.2, 0, 1);
          mat.opacity = Math.pow(distNorm, 1.4) * nearFade * 0.22;
          mat.color.lerp(accent, 1 - Math.exp(-4 * dt));
        }
      });
    }

    // Drift subtle bokeh dust particles forward with scroll velocity
    if (particlesRef.current) {
      particlesRef.current.position.z = ((offset * 12 + t * 0.35) % 10) - 2;
      particlesRef.current.rotation.z = Math.sin(t * 0.08) * 0.04;
    }
    if (particleMatRef.current) {
      particleMatRef.current.color.lerp(accent, 1 - Math.exp(-3 * dt));
    }
  });

  return (
    <group>
      {/* Perspective Timeline Tunnel aperture gates */}
      <group ref={gatesGroupRef}>
        {gateItems.map((item, idx) => (
          <primitive
            key={idx}
            object={item.object}
            position={[0, 0, -idx * GATE_SPACING]}
          />
        ))}
      </group>

      {/* Atmospheric film dust / bokeh motes */}
      <points ref={particlesRef} geometry={particleGeo}>
        <pointsMaterial
          ref={particleMatRef}
          color="#a78bfa"
          size={0.065}
          transparent
          opacity={0.45}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Subtle studio playhead grid floor receding down Z */}
      <gridHelper
        args={[36, 36, '#3b3f5c', '#181a28']}
        position={[0, -3.15, -6]}
      />
    </group>
  );
}
