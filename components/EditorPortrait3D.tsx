'use client';

import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { createEditorPortraitTexture } from '@/lib/textures';
import { smoothstep } from '@/lib/timelineData';

const CLIP_BARS = [
  { pos: [-2.02, 0.96, 0.34] as [number, number, number], size: [0.95, 0.14, 0.08] as [number, number, number], color: '#9999FF', phase: 0.4 },
  { pos: [-1.85, -0.88, 0.48] as [number, number, number], size: [1.18, 0.12, 0.08] as [number, number, number], color: '#00E5FF', phase: 1.7 },
  { pos: [2.04, 0.68, 0.38] as [number, number, number], size: [0.88, 0.13, 0.08] as [number, number, number], color: '#FF6B6B', phase: 2.9 },
  { pos: [1.9, -1.06, 0.34] as [number, number, number], size: [1.05, 0.12, 0.08] as [number, number, number], color: '#C084FC', phase: 4.1 },
];

interface EditorPortrait3DProps {
  scrollProgressRef: MutableRefObject<number>;
}

export default function EditorPortrait3D({ scrollProgressRef }: EditorPortrait3DProps) {
  const { viewport } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const frameMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const portraitMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const rimMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const clipRefs = useRef<(THREE.Mesh | null)[]>([]);
  const lastWaveUpdateRef = useRef<number>(-1);

  const { texture: portraitTexture, drawPhoto, updateWaveform } = useMemo(
    () => createEditorPortraitTexture(),
    []
  );
  const frameGeo = useMemo(() => new RoundedBoxGeometry(3.05, 3.78, 0.22, 5, 0.18), []);
  const rimGeo = useMemo(() => new RoundedBoxGeometry(3.16, 3.89, 0.12, 4, 0.2), []);
  const planeGeo = useMemo(() => new THREE.PlaneGeometry(2.86, 3.58), []);

  // Load Dilux Antany's local portrait image onto the 3D frame CanvasTexture
  useEffect(() => {
    let active = true;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (active) drawPhoto(img);
    };
    img.src = '/profile.jpg';
    return () => {
      active = false;
    };
  }, [drawPhoto]);

  useEffect(() => {
    return () => {
      portraitTexture.dispose();
      frameGeo.dispose();
      rimGeo.dispose();
      planeGeo.dispose();
    };
  }, [portraitTexture, frameGeo, rimGeo, planeGeo]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const dt = Math.min(delta, 0.05);
    const offset = scrollProgressRef.current;
    const t = state.clock.elapsedTime;
    const isNarrow = viewport.width < 8.5;

    // Phase 1 (0.00 -> 0.18): Hero RIGHT side -> sweeps across & dips BELOW-LEFT for the "About" stop!
    const toAbout = smoothstep(0.0, 0.175, offset);
    // Phase 2 (0.21 -> 0.36): Exits gracefully down-left & past depth as Pr logo rushes forward
    const exitAfterAbout = smoothstep(0.21, 0.365, offset);

    const heroX = isNarrow ? 0 : 1.75;
    const heroY = isNarrow ? 1.24 : 0.06;
    const heroZ = 0.72;
    const heroScale = isNarrow ? 0.56 : 0.94;
    const heroRotY = isNarrow ? 0 : -0.22;

    const aboutX = isNarrow ? 0 : -1.92;
    const aboutY = isNarrow ? 1.26 : -0.78;
    const aboutZ = isNarrow ? 0.35 : 1.38;
    const aboutScale = isNarrow ? 0.52 : 0.84;
    const aboutRotY = isNarrow ? 0.05 : 0.34;
    const aboutRotX = isNarrow ? 0.04 : -0.1;
    const aboutRotZ = isNarrow ? 0 : -0.04;

    let targetX = THREE.MathUtils.lerp(heroX, aboutX, toAbout);
    let targetY = THREE.MathUtils.lerp(heroY, aboutY, toAbout);
    let targetZ = THREE.MathUtils.lerp(heroZ, aboutZ, toAbout);
    let targetScale = THREE.MathUtils.lerp(heroScale, aboutScale, toAbout);
    let targetRotY = THREE.MathUtils.lerp(heroRotY, aboutRotY, toAbout);
    let targetRotX = THREE.MathUtils.lerp(0, aboutRotX, toAbout);
    let targetRotZ = THREE.MathUtils.lerp(0, aboutRotZ, toAbout);
    let targetOpacity = 1;

    if (exitAfterAbout > 0) {
      targetX -= exitAfterAbout * (isNarrow ? 0.6 : 2.35);
      targetY -= exitAfterAbout * 1.45;
      targetZ = THREE.MathUtils.lerp(targetZ, -5.8, exitAfterAbout);
      targetScale *= THREE.MathUtils.lerp(1, 0.58, exitAfterAbout);
      targetRotY += exitAfterAbout * 0.45;
      targetRotZ -= exitAfterAbout * 0.14;
      targetOpacity = 1 - smoothstep(0.05, 0.88, exitAfterAbout);
    }

    // Subtle idle float + pointer parallax
    const bobY = Math.sin(t * 0.9) * 0.07;
    const pointerX = state.pointer.x * 0.16 * (1 - exitAfterAbout);
    const pointerY = -state.pointer.y * 0.1 * (1 - exitAfterAbout);

    const lerpFactor = 1 - Math.exp(-8 * dt);
    group.position.x = THREE.MathUtils.lerp(group.position.x, targetX, lerpFactor);
    group.position.y = THREE.MathUtils.lerp(group.position.y, targetY + bobY, lerpFactor);
    group.position.z = THREE.MathUtils.lerp(group.position.z, targetZ, lerpFactor);
    group.scale.setScalar(THREE.MathUtils.lerp(group.scale.x, targetScale, lerpFactor));
    group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetRotY + pointerX, lerpFactor);
    group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, targetRotX + pointerY, lerpFactor);
    group.rotation.z = THREE.MathUtils.lerp(group.rotation.z, targetRotZ, lerpFactor);

    group.visible = targetOpacity > 0.015 || exitAfterAbout < 0.98;

    // Live 124 BPM beat-rhythm waveform & sweeping playhead (~30fps to keep scroll buttery smooth)
    if (group.visible && t - lastWaveUpdateRef.current >= 1 / 30) {
      lastWaveUpdateRef.current = t;
      updateWaveform(t, offset);
    }

    if (portraitMatRef.current) {
      portraitMatRef.current.opacity = THREE.MathUtils.lerp(
        portraitMatRef.current.opacity,
        targetOpacity,
        lerpFactor
      );
    }
    if (frameMatRef.current) {
      frameMatRef.current.opacity = THREE.MathUtils.lerp(
        frameMatRef.current.opacity,
        targetOpacity * 0.94,
        lerpFactor
      );
    }
    if (rimMatRef.current) {
      rimMatRef.current.opacity = THREE.MathUtils.lerp(
        rimMatRef.current.opacity,
        targetOpacity * 0.8,
        lerpFactor
      );
      // Shift rim glow subtly from violet/cyan -> strong cyan when in About mode
      rimMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        rimMatRef.current.emissiveIntensity,
        0.5 + toAbout * 0.85,
        lerpFactor
      );
    }

    // Float satellite timeline clips around the portrait and widen spread subtly on scroll
    clipRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const cfg = CLIP_BARS[i];
      const spread = 1 + toAbout * 0.16 + exitAfterAbout * 0.55;
      mesh.position.y = cfg.pos[1] * spread + Math.sin(t * 1.15 + cfg.phase) * 0.12;
      mesh.position.x = cfg.pos[0] * spread + Math.cos(t * 0.7 + cfg.phase) * 0.08;
      const mat = mesh.material as THREE.MeshStandardMaterial;
      mat.opacity = THREE.MathUtils.lerp(mat.opacity, targetOpacity * 0.88, lerpFactor);
      mat.emissiveIntensity = 0.6 + Math.sin(t * 2 + cfg.phase) * 0.28;
    });
  });

  return (
    <group ref={groupRef} position={[1.75, 0.06, 0.72]} scale={0.94}>
      {/* Beveled obsidian glass chassis */}
      <mesh geometry={frameGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          ref={frameMatRef}
          color="#0a0b14"
          metalness={0.55}
          roughness={0.18}
          clearcoat={1}
          clearcoatRoughness={0.1}
          transparent
          opacity={0.94}
        />
      </mesh>

      {/* Subtle metallic neon edge frame */}
      <mesh geometry={rimGeo} position={[0, 0, -0.04]}>
        <meshStandardMaterial
          ref={rimMatRef}
          color="#00e5ff"
          emissive="#00b4d8"
          emissiveIntensity={0.55}
          metalness={0.85}
          roughness={0.2}
          transparent
          opacity={0.8}
        />
      </mesh>

      {/* Dilux Antany portrait canvas face */}
      <mesh geometry={planeGeo} position={[0, 0, 0.118]}>
        <meshBasicMaterial
          ref={portraitMatRef}
          map={portraitTexture}
          transparent
          opacity={1}
          toneMapped={false}
        />
      </mesh>

      {/* Floating 3D timeline clip accents flanking the monitor */}
      {CLIP_BARS.map((bar, i) => (
        <mesh
          key={bar.color}
          ref={(el) => {
            clipRefs.current[i] = el;
          }}
          position={bar.pos}
        >
          <boxGeometry args={bar.size} />
          <meshStandardMaterial
            color={bar.color}
            emissive={bar.color}
            emissiveIntensity={0.65}
            roughness={0.25}
            metalness={0.4}
            transparent
            opacity={0.88}
          />
        </mesh>
      ))}
    </group>
  );
}
