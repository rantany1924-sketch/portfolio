'use client';

import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { SOFTWARE_STOPS, type TimelineStop } from '@/lib/timelineData';
import { createGlowSpriteTexture, createLogoBadgeTexture } from '@/lib/textures';

interface BadgeRefs {
  group: THREE.Group | null;
  glassMat: THREE.MeshPhysicalMaterial | null;
  rimMat: THREE.MeshStandardMaterial | null;
  faceMat: THREE.MeshBasicMaterial | null;
  backMat: THREE.MeshStandardMaterial | null;
  haloMat: THREE.SpriteMaterial | null;
  ringMesh: THREE.Mesh | null;
  ringMat: THREE.MeshBasicMaterial | null;
}

const HELIX_STEP = 0.19;

interface LogoCarousel3DProps {
  scrollProgressRef: MutableRefObject<number>;
}

export default function LogoCarousel3D({ scrollProgressRef }: LogoCarousel3DProps) {
  const { viewport } = useThree();

  const badgesRef = useRef<BadgeRefs[]>(
    SOFTWARE_STOPS.map(() => ({
      group: null,
      glassMat: null,
      rimMat: null,
      faceMat: null,
      backMat: null,
      haloMat: null,
      ringMesh: null,
      ringMat: null,
    }))
  );

  // Shared geometries & glow sprite texture
  const glassGeo = useMemo(() => new RoundedBoxGeometry(1.96, 1.96, 0.24, 5, 0.28), []);
  const rimGeo = useMemo(() => new RoundedBoxGeometry(2.04, 2.04, 0.14, 4, 0.3), []);
  const faceGeo = useMemo(() => new THREE.PlaneGeometry(1.9, 1.9), []);
  const ringGeo = useMemo(() => new THREE.TorusGeometry(1.52, 0.02, 12, 72), []);
  const glowTexture = useMemo(() => createGlowSpriteTexture(), []);

  // Crisp procedural CanvasTextures for Pr, DaVinci, Ae, Avid (zero external assets)
  const logoTextures = useMemo(
    () => SOFTWARE_STOPS.map((stop) => createLogoBadgeTexture(stop)),
    []
  );

  useEffect(() => {
    return () => {
      glassGeo.dispose();
      rimGeo.dispose();
      faceGeo.dispose();
      ringGeo.dispose();
      glowTexture.dispose();
      logoTextures.forEach((tex) => tex.dispose());
    };
  }, [glassGeo, rimGeo, faceGeo, ringGeo, glowTexture, logoTextures]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const offset = scrollProgressRef.current;
    const t = state.clock.elapsedTime;
    const isNarrow = viewport.width < 8.5;
    const responsiveScale = isNarrow ? 0.58 : 1.0;

    // Smooth frame-rate-independent lerp factor
    const damp = 1 - Math.exp(-8.5 * dt);

    SOFTWARE_STOPS.forEach((stop: TimelineStop, i: number) => {
      const ref = badgesRef.current[i];
      const group = ref.group;
      if (!group) return;

      const isLast = i === SOFTWARE_STOPS.length - 1;
      const rawDelta = (offset - stop.offset) / HELIX_STEP;

      // Hold the final Avid logo locked crisply at the focal plane from 0.93 -> 1.00
      const d = isLast && rawDelta > 0 ? 0 : rawDelta;
      const extraFinalPush = isLast && rawDelta > 0 ? Math.min(0.24, rawDelta * 0.45) : 0;

      // Alternate sides! Text on RIGHT => 3D logo on LEFT (-1.85); Text on LEFT => 3D logo on RIGHT (+1.85)
      const sideSign = stop.textSide === 'right' ? -1 : 1;
      const activeBaseX = isNarrow ? 0 : sideSign * 1.82;
      const activeBaseY = isNarrow ? 1.24 : 0.04;
      // Gently turn active logo slightly inward toward the opposite-side text panel
      const activeRotY = isNarrow ? 0 : -sideSign * 0.16;

      // Gaussian proximity weight [0..1] peaking sharply when logo is active at focal plane
      const focusWeight = Math.exp(-(d * d) * 6.5);

      let targetX = activeBaseX;
      let targetY = activeBaseY;
      let targetZ = 2.5 + extraFinalPush;
      let targetScale = 1.38 * responsiveScale;
      let targetRotX = 0;
      let targetRotY = activeRotY;
      let targetRotZ = 0;
      let targetOpacity = 1;

      if (d < 0) {
        // UPCOMING: stacked in a circular Z-depth helix behind the focal plane (z: -4 to -8.5)
        const ahead = -d;
        const nearBlend = Math.min(1, ahead);
        const depthTier = Math.max(0, ahead - 1);

        targetZ = THREE.MathUtils.lerp(2.5, -4.1, nearBlend) - Math.min(4.4, depthTier * 1.5);

        const helixAngle = i * (Math.PI * 0.52) + ahead * 1.05;
        const radiusX = isNarrow ? 1.8 : 3.55;
        const radiusY = isNarrow ? 1.15 : 1.55;
        const spiralSpread = Math.pow(nearBlend, 0.88);

        targetX = THREE.MathUtils.lerp(
          activeBaseX,
          Math.sin(helixAngle) * radiusX,
          spiralSpread
        );
        targetY = THREE.MathUtils.lerp(
          activeBaseY,
          Math.cos(helixAngle) * radiusY + 0.12,
          spiralSpread
        );

        targetRotY = THREE.MathUtils.lerp(
          activeRotY,
          Math.sin(helixAngle) * 0.58,
          spiralSpread
        );
        targetRotX = Math.cos(helixAngle) * 0.2 * spiralSpread;
        targetRotZ = Math.sin(helixAngle) * 0.1 * spiralSpread;

        targetScale =
          THREE.MathUtils.lerp(1.38, 0.76, nearBlend) *
          Math.max(0.52, 1 - depthTier * 0.11) *
          responsiveScale;

        // Subtle dimmed presence in the deep Tunnel helix so you ALWAYS see upcoming logos flying forward!
        targetOpacity = THREE.MathUtils.lerp(1.0, 0.34, Math.min(1, ahead * 0.95));
        if (ahead > 2.2) {
          targetOpacity = Math.max(0.18, 0.34 - (ahead - 2.2) * 0.08);
        }
      } else if (d > 0) {
        // OUTGOING: sweeps dramatically off its own side PAST the camera (z: 6.7)
        const p = Math.min(1.25, d);
        const clampedP = Math.min(1, p);

        targetZ = THREE.MathUtils.lerp(2.5, 6.7, p);
        targetX = activeBaseX + sideSign * Math.pow(clampedP, 1.12) * (isNarrow ? 2.4 : 3.7);
        targetY = activeBaseY + (i % 2 === 0 ? 0.55 : -0.5) * clampedP;
        targetScale = THREE.MathUtils.lerp(1.38, 1.9, clampedP) * responsiveScale;
        targetRotY = activeRotY + sideSign * 0.48 * clampedP;
        targetRotZ = sideSign * 0.14 * clampedP;
        targetRotX = -0.1 * clampedP;

        targetOpacity = Math.max(0, 1 - Math.pow(clampedP / 0.82, 1.55));
      }

      // Idle floating bobbing + mouse-parallax tilt on active logo
      const bobY = Math.sin(t * 1.45 + i * 1.6) * (0.04 + focusWeight * 0.08);
      const bobRotX = Math.cos(t * 0.9 + i * 1.1) * 0.025 * focusWeight;
      const mouseTiltY = state.pointer.x * 0.24 * focusWeight;
      const mouseTiltX = -state.pointer.y * 0.18 * focusWeight;

      group.position.x = THREE.MathUtils.lerp(group.position.x, targetX, damp);
      group.position.y = THREE.MathUtils.lerp(group.position.y, targetY + bobY, damp);
      group.position.z = THREE.MathUtils.lerp(group.position.z, targetZ, damp);

      group.scale.setScalar(THREE.MathUtils.lerp(group.scale.x, targetScale, damp));

      group.rotation.x = THREE.MathUtils.lerp(
        group.rotation.x,
        targetRotX + bobRotX + mouseTiltX,
        damp
      );
      group.rotation.y = THREE.MathUtils.lerp(
        group.rotation.y,
        targetRotY + mouseTiltY,
        damp
      );
      group.rotation.z = THREE.MathUtils.lerp(group.rotation.z, targetRotZ, damp);

      if (ref.faceMat) {
        ref.faceMat.opacity = THREE.MathUtils.lerp(ref.faceMat.opacity, targetOpacity, damp);
      }
      if (ref.glassMat) {
        ref.glassMat.opacity = THREE.MathUtils.lerp(
          ref.glassMat.opacity,
          targetOpacity * (0.48 + focusWeight * 0.44),
          damp
        );
      }
      if (ref.rimMat) {
        ref.rimMat.opacity = THREE.MathUtils.lerp(
          ref.rimMat.opacity,
          targetOpacity * (0.42 + focusWeight * 0.58),
          damp
        );
        ref.rimMat.emissiveIntensity = THREE.MathUtils.lerp(
          ref.rimMat.emissiveIntensity,
          0.18 + focusWeight * 2.2,
          damp
        );
      }
      if (ref.backMat) {
        ref.backMat.opacity = THREE.MathUtils.lerp(
          ref.backMat.opacity,
          targetOpacity * 0.65,
          damp
        );
      }
      if (ref.haloMat) {
        const pulse = 1 + Math.sin(t * 2.4 + i) * 0.08;
        ref.haloMat.opacity = THREE.MathUtils.lerp(
          ref.haloMat.opacity,
          focusWeight * 0.55 * targetOpacity * pulse,
          damp
        );
      }
      if (ref.ringMesh && ref.ringMat) {
        ref.ringMesh.rotation.z = t * (0.3 + i * 0.06) * (i % 2 === 0 ? 1 : -1);
        ref.ringMesh.rotation.x = Math.sin(t * 0.5 + i) * 0.25;
        ref.ringMat.opacity = THREE.MathUtils.lerp(
          ref.ringMat.opacity,
          focusWeight * 0.52 * targetOpacity,
          damp
        );
        const ringScale = THREE.MathUtils.lerp(0.86, 1.07, focusWeight);
        ref.ringMesh.scale.setScalar(
          THREE.MathUtils.lerp(ref.ringMesh.scale.x, ringScale, damp)
        );
      }

      group.visible = ref.faceMat
        ? ref.faceMat.opacity > 0.015 || targetOpacity > 0.015
        : true;
    });
  });

  return (
    <group>
      {SOFTWARE_STOPS.map((stop, i) => (
        <group
          key={stop.id}
          ref={(el) => {
            badgesRef.current[i].group = el;
          }}
          position={[Math.sin(i * 1.5) * 3.4, Math.cos(i * 1.5) * 1.4, -4.5 - i * 1.4]}
          scale={0.7}
        >
          {/* Crisp neon atmospheric halo sprite behind the active badge */}
          <sprite position={[0, 0, -0.35]} scale={[4.5, 4.5, 1]}>
            <spriteMaterial
              ref={(el) => {
                badgesRef.current[i].haloMat = el;
              }}
              map={glowTexture}
              color={stop.accentHex}
              transparent
              opacity={0}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </sprite>

          {/* Glossy beveled glassmorphic badge slab */}
          <mesh geometry={glassGeo}>
            <meshPhysicalMaterial
              ref={(el) => {
                badgesRef.current[i].glassMat = el;
              }}
              color="#0b0d17"
              roughness={0.12}
              metalness={0.35}
              clearcoat={1}
              clearcoatRoughness={0.08}
              reflectivity={0.95}
              transparent
              opacity={0.34}
            />
          </mesh>

          {/* Crisp emissive neon rim bevel */}
          <mesh geometry={rimGeo} position={[0, 0, -0.02]}>
            <meshStandardMaterial
              ref={(el) => {
                badgesRef.current[i].rimMat = el;
              }}
              color={stop.accentHex}
              emissive={stop.accentHex}
              emissiveIntensity={0.4}
              roughness={0.2}
              metalness={0.85}
              transparent
              opacity={0.34}
              toneMapped={false}
            />
          </mesh>

          {/* Front high-DPI procedural CanvasTexture badge artwork */}
          <mesh geometry={faceGeo} position={[0, 0, 0.126]}>
            <meshBasicMaterial
              ref={(el) => {
                badgesRef.current[i].faceMat = el;
              }}
              map={logoTextures[i]}
              transparent
              opacity={0.34}
              toneMapped={false}
            />
          </mesh>

          {/* Frosted back face so helix rotation catches light cleanly */}
          <mesh geometry={faceGeo} position={[0, 0, -0.126]} rotation={[0, Math.PI, 0]}>
            <meshStandardMaterial
              ref={(el) => {
                badgesRef.current[i].backMat = el;
              }}
              color={stop.secondaryHex}
              emissive={stop.secondaryHex}
              emissiveIntensity={0.22}
              roughness={0.3}
              metalness={0.7}
              transparent
              opacity={0.25}
            />
          </mesh>

          {/* Delicate orbital tracking ring visible around the active badge */}
          <mesh
            ref={(el) => {
              badgesRef.current[i].ringMesh = el;
            }}
            geometry={ringGeo}
            position={[0, 0, -0.1]}
          >
            <meshBasicMaterial
              ref={(el) => {
                badgesRef.current[i].ringMat = el;
              }}
              color={stop.accentHex}
              transparent
              opacity={0}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
