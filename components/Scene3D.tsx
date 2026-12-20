'use client';

import {
  Component,
  useCallback,
  useRef,
  useState,
  type MutableRefObject,
  type ReactNode,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import EditorPortrait3D from './EditorPortrait3D';
import LogoCarousel3D from './LogoCarousel3D';
import TimelineTunnel3D from './TimelineTunnel3D';
import ScrollOverlay, { type ScrollOverlayHandle } from './ScrollOverlay';
import { TIMELINE_STOPS, getActiveStopIndex, smoothstep } from '@/lib/timelineData';

interface Scene3DProps {
  /** Scroll track element (600vh) whose live getBoundingClientRect drives the 3D Timeline Tunnel */
  trackRef: React.RefObject<HTMLDivElement | null>;
  onJumpToStop: (offset: number) => void;
  onActiveStopChange?: (index: number) => void;
  onOpenShowreel: () => void;
  onOpenBooking: () => void;
  onScrollToDisciplines: () => void;
}

interface ScrollRigProps {
  trackRef: React.RefObject<HTMLDivElement | null>;
  scrollProgressRef: MutableRefObject<number>;
  overlayRef: React.RefObject<ScrollOverlayHandle | null>;
  onActiveStopChange?: (index: number) => void;
}

/**
 * ScrollRig reads the live 600vh track rect directly inside useFrame (100% immune
 * to dropped scroll events or overflow container quirks), smoothly damps [0..1],
 * and drives camera panning/banking, dynamic brand lighting, 3D objects, and HUD overlays.
 */
function ScrollRig({
  trackRef,
  scrollProgressRef,
  overlayRef,
  onActiveStopChange,
}: ScrollRigProps) {
  const { camera } = useThree();
  const accentLightRef = useRef<THREE.PointLight>(null);
  const rimLightRef = useRef<THREE.PointLight>(null);
  const targetColorRef = useRef<THREE.Color>(new THREE.Color(TIMELINE_STOPS[0].accentHex));
  const targetSecondaryRef = useRef<THREE.Color>(new THREE.Color(TIMELINE_STOPS[0].secondaryHex));
  const smoothAccentRef = useRef<THREE.Color>(new THREE.Color(TIMELINE_STOPS[0].accentHex));
  const lastStopRef = useRef<number>(-1);
  const prevOffsetRef = useRef<number>(0);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);

    // Live per-frame scroll read via getBoundingClientRect (never misses a pixel!)
    let rawOffset = 0;
    const trackEl = trackRef.current;
    if (trackEl) {
      const rect = trackEl.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      rawOffset = THREE.MathUtils.clamp(-rect.top / scrollable, 0, 1);
    }

    // Smooth cinematic damping (~0.18 feel)
    const smoothDamp = 1 - Math.exp(-8.5 * dt);
    const offset = THREE.MathUtils.lerp(scrollProgressRef.current, rawOffset, smoothDamp);
    scrollProgressRef.current = offset;

    // Velocity-based subtle cinema camera roll banking during fast scrolls
    const velocity = (offset - prevOffsetRef.current) / Math.max(dt, 0.008);
    prevOffsetRef.current = offset;

    const activeIdx = getActiveStopIndex(offset);
    const activeStop = TIMELINE_STOPS[activeIdx];
    const sideSign = activeStop.textSide === 'right' ? -1 : 1;

    // Camera pans subtly toward the active 3D object & pitches softly down on About stop
    const aboutDip = smoothstep(0.04, 0.18, offset) * (1 - smoothstep(0.21, 0.34, offset));
    const targetCamX = sideSign * 0.48 + state.pointer.x * 0.28;
    const targetCamY = -aboutDip * 0.26 + state.pointer.y * 0.16;
    const targetCamZ = THREE.MathUtils.lerp(7.9, 6.95, offset);
    const targetLookX = sideSign * 0.24;
    const targetLookY = -aboutDip * 0.22;
    const targetRoll = THREE.MathUtils.clamp(velocity * -0.09, -0.045, 0.045);

    const camDamp = 1 - Math.exp(-5.5 * dt);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCamZ, camDamp);
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetCamX, camDamp);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamY, camDamp);
    camera.lookAt(targetLookX, targetLookY, 0.2);
    camera.rotation.z += targetRoll;

    // Dynamic brand accent key light follows active logo's color & side
    targetColorRef.current.set(activeStop.accentHex);
    targetSecondaryRef.current.set(activeStop.secondaryHex);
    smoothAccentRef.current.lerp(targetColorRef.current, camDamp);

    if (accentLightRef.current) {
      accentLightRef.current.color.lerp(targetColorRef.current, camDamp);
      accentLightRef.current.position.x = THREE.MathUtils.lerp(
        accentLightRef.current.position.x,
        sideSign * 3.1,
        camDamp
      );
      accentLightRef.current.intensity = THREE.MathUtils.lerp(
        accentLightRef.current.intensity,
        activeIdx <= 1 ? 26 : 38,
        camDamp
      );
    }
    if (rimLightRef.current) {
      rimLightRef.current.color.lerp(targetSecondaryRef.current, camDamp);
      rimLightRef.current.position.x = THREE.MathUtils.lerp(
        rimLightRef.current.position.x,
        -sideSign * 4.2,
        camDamp
      );
    }

    overlayRef.current?.update(offset);

    if (lastStopRef.current !== activeIdx) {
      lastStopRef.current = activeIdx;
      onActiveStopChange?.(activeIdx);
    }
  });

  return (
    <>
      <color attach="background" args={['#06060a']} />
      <fog attach="fog" args={['#06060a', 8.5, 22]} />

      <ambientLight intensity={0.44} />
      <directionalLight position={[5, 6, 8]} intensity={1.15} color="#f5f3ff" />

      <pointLight
        ref={accentLightRef}
        position={[3.1, 0.8, 4.8]}
        intensity={26}
        distance={19}
        decay={2}
        color={TIMELINE_STOPS[0].accentHex}
      />

      <pointLight
        ref={rimLightRef}
        position={[-4.2, -1.8, 1.5]}
        intensity={18}
        distance={17}
        decay={2}
        color={TIMELINE_STOPS[0].secondaryHex}
      />

      {/* Procedural Lightformer reflections — zero external HDR fetches */}
      <Environment resolution={128} frames={1} environmentIntensity={0.68}>
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#e0e7ff"
          position={[0, 5, 4]}
          rotation={[Math.PI / 3, 0, 0]}
          scale={[10, 2.5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.9}
          color="#00e5ff"
          position={[-6, 1, 2]}
          rotation={[0, Math.PI / 2.2, 0]}
          scale={[5, 5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.1}
          color="#c084fc"
          position={[6, 0, 2]}
          rotation={[0, -Math.PI / 2.2, 0]}
          scale={[5, 5, 1]}
        />
      </Environment>

      <TimelineTunnel3D
        accentColorRef={smoothAccentRef}
        scrollProgressRef={scrollProgressRef}
      />

      <EditorPortrait3D scrollProgressRef={scrollProgressRef} />

      <LogoCarousel3D scrollProgressRef={scrollProgressRef} />
    </>
  );
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class CanvasErrorBoundary extends Component<
  { children: ReactNode; onError: () => void },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

export default function Scene3D({
  trackRef,
  onJumpToStop,
  onActiveStopChange,
  onOpenShowreel,
  onOpenBooking,
  onScrollToDisciplines,
}: Scene3DProps) {
  const overlayRef = useRef<ScrollOverlayHandle | null>(null);
  const scrollProgressRef = useRef<number>(0);
  const [webglFailed, setWebglFailed] = useState(false);

  const handleFailure = useCallback(() => {
    setWebglFailed(true);
  }, []);

  if (webglFailed) {
    return (
      <div className="relative w-full h-full flex items-center justify-center bg-obsidian text-zinc-300 px-6 text-center">
        <div className="space-y-3 max-w-sm">
          <p className="font-mono text-xs tracking-widest text-violet-300 uppercase">
            WebGL Unavailable
          </p>
          <p className="text-sm text-zinc-400">
            Scroll down to explore the full pipeline flow and six disciplines.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden bg-obsidian">
      {/* Subtle radial vignette glow layer behind Canvas */}
      <div
        className="pointer-events-none absolute inset-0 z-0 opacity-65"
        style={{
          background:
            'radial-gradient(circle at 55% 45%, rgba(0,229,255,0.12), rgba(112,0,255,0.14) 36%, rgba(6,6,10,0) 68%)',
        }}
      />

      <CanvasErrorBoundary onError={handleFailure}>
        <Canvas
          className="relative z-10 w-full h-full"
          dpr={[1, 2]}
          camera={{ position: [0, 0, 7.9], fov: 42, near: 0.1, far: 60 }}
          gl={{
            antialias: true,
            alpha: false,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.15,
          }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            canvas.addEventListener(
              'webglcontextlost',
              (e) => {
                e.preventDefault();
                handleFailure();
              },
              { once: true }
            );
          }}
        >
          <ScrollRig
            trackRef={trackRef}
            scrollProgressRef={scrollProgressRef}
            overlayRef={overlayRef}
            onActiveStopChange={onActiveStopChange}
          />
        </Canvas>
      </CanvasErrorBoundary>

      <div className="pointer-events-none absolute inset-0 z-10 film-grain opacity-40" />

      <ScrollOverlay
        ref={overlayRef}
        onJumpToStop={onJumpToStop}
        onOpenShowreel={onOpenShowreel}
        onOpenBooking={onOpenBooking}
        onScrollToDisciplines={onScrollToDisciplines}
      />
    </div>
  );
}
