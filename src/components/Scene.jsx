import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import { easing } from 'maath';
import * as THREE from 'three';
import ProjectGallery from './ProjectGallery';
import CRTEffect from './CRTEffect';
import { getActiveTheme } from '../data/portfolio';

function createFloorGlowTexture() {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
  grad.addColorStop(0.45, 'rgba(255, 255, 255, 0.25)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

// Dynamic Scene Environment, Lighting & Floor Atmosphere Updater
function SceneEnvironment({ themeConfig, isLight, activeAccent }) {
  const { scene } = useThree();
  const ambientLightRef = useRef(null);
  const keyLightRef = useRef(null);
  const rimLightRef = useRef(null);
  const spotLightRef = useRef(null);
  const accentLightRef = useRef(null);
  const floorMatRef = useRef(null);
  const floorGlowMatRef = useRef(null);
  const ringMat1Ref = useRef(null);
  const ringMat2Ref = useRef(null);
  const initializedRef = useRef(false);

  const floorGlowTex = useMemo(() => createFloorGlowTexture(), []);
  const stageAccent = isLight ? themeConfig.accent : (activeAccent || themeConfig.accent);
  const targetFloorRoughness = isLight ? 0.95 : (themeConfig.roughness ?? 0.3);
  const targetFloorMetalness = isLight ? 0.0 : (themeConfig.metalness ?? 0.6);

  // Set initial colors/intensities once so subsequent theme/mode changes damp smoothly
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    scene.background = new THREE.Color(themeConfig.bgHex);
    scene.fog = new THREE.Fog(themeConfig.fogHex, isLight ? 12 : 14, isLight ? 30 : 38);

    if (ambientLightRef.current) {
      ambientLightRef.current.intensity = isLight ? 2.6 : 1.1;
    }
    if (keyLightRef.current) {
      keyLightRef.current.color.set(themeConfig.keyLight);
      keyLightRef.current.intensity = isLight ? 1.1 : 3.5;
    }
    if (rimLightRef.current) {
      rimLightRef.current.color.set(themeConfig.rimLight);
      rimLightRef.current.intensity = isLight ? 0.7 : 2.8;
    }
    if (spotLightRef.current) {
      spotLightRef.current.color.set(themeConfig.spotLight);
      spotLightRef.current.intensity = isLight ? 1.2 : 3.0;
    }
    if (accentLightRef.current) {
      accentLightRef.current.color.set(stageAccent);
      accentLightRef.current.intensity = isLight ? 0.55 : 2.4;
    }
    if (floorMatRef.current) {
      floorMatRef.current.color.set(themeConfig.floorColor);
      floorMatRef.current.roughness = targetFloorRoughness;
      floorMatRef.current.metalness = targetFloorMetalness;
    }
    if (floorGlowMatRef.current) {
      floorGlowMatRef.current.color.set(stageAccent);
      floorGlowMatRef.current.opacity = isLight ? 0.08 : 0.2;
    }
    if (ringMat1Ref.current) {
      ringMat1Ref.current.color.set(themeConfig.sparkle);
      ringMat1Ref.current.opacity = isLight ? 0.08 : 0.18;
    }
    if (ringMat2Ref.current) {
      ringMat2Ref.current.color.set(themeConfig.sparkle);
      ringMat2Ref.current.opacity = isLight ? 0.05 : 0.12;
    }
  }, [scene, themeConfig, isLight, stageAccent, targetFloorRoughness, targetFloorMetalness]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);

    if (scene.background instanceof THREE.Color) {
      easing.dampC(scene.background, themeConfig.bgHex, 0.25, dt);
    }
    if (scene.fog instanceof THREE.Fog) {
      easing.dampC(scene.fog.color, themeConfig.fogHex, 0.25, dt);
      easing.damp(scene.fog, 'near', isLight ? 12 : 14, 0.25, dt);
      easing.damp(scene.fog, 'far', isLight ? 30 : 38, 0.25, dt);
    }

    if (ambientLightRef.current) {
      easing.damp(ambientLightRef.current, 'intensity', isLight ? 2.6 : 1.1, 0.25, dt);
    }
    if (keyLightRef.current) {
      easing.dampC(keyLightRef.current.color, themeConfig.keyLight, 0.25, dt);
      easing.damp(keyLightRef.current, 'intensity', isLight ? 1.1 : 3.5, 0.25, dt);
    }
    if (rimLightRef.current) {
      easing.dampC(rimLightRef.current.color, themeConfig.rimLight, 0.25, dt);
      easing.damp(rimLightRef.current, 'intensity', isLight ? 0.7 : 2.8, 0.25, dt);
    }
    if (spotLightRef.current) {
      easing.dampC(spotLightRef.current.color, themeConfig.spotLight, 0.25, dt);
      easing.damp(spotLightRef.current, 'intensity', isLight ? 1.2 : 3.0, 0.25, dt);
    }
    if (accentLightRef.current) {
      easing.dampC(accentLightRef.current.color, stageAccent, 0.25, dt);
      easing.damp(accentLightRef.current, 'intensity', isLight ? 0.55 : 2.4, 0.25, dt);
    }
    if (floorMatRef.current) {
      easing.dampC(floorMatRef.current.color, themeConfig.floorColor, 0.25, dt);
      easing.damp(floorMatRef.current, 'roughness', targetFloorRoughness, 0.25, dt);
      easing.damp(floorMatRef.current, 'metalness', targetFloorMetalness, 0.25, dt);
    }
    if (floorGlowMatRef.current) {
      easing.dampC(floorGlowMatRef.current.color, stageAccent, 0.25, dt);
      easing.damp(floorGlowMatRef.current, 'opacity', isLight ? 0.08 : 0.2, 0.25, dt);
    }
    if (ringMat1Ref.current) {
      easing.dampC(ringMat1Ref.current.color, themeConfig.sparkle, 0.25, dt);
      easing.damp(ringMat1Ref.current, 'opacity', isLight ? 0.08 : 0.18, 0.25, dt);
    }
    if (ringMat2Ref.current) {
      easing.dampC(ringMat2Ref.current.color, themeConfig.sparkle, 0.25, dt);
      easing.damp(ringMat2Ref.current, 'opacity', isLight ? 0.05 : 0.12, 0.25, dt);
    }
  });

  return (
    <>
      <ambientLight ref={ambientLightRef} color="#ffffff" />
      <directionalLight ref={keyLightRef} position={[7, 8, 8]} />
      <directionalLight ref={rimLightRef} position={[-7, -4, 6]} />
      <spotLight ref={spotLightRef} position={[0, 10, 8]} angle={0.6} penumbra={1} />
      <pointLight ref={accentLightRef} position={[0, 1.5, 5.2]} distance={18} decay={2} />

      {/* Studio Floor Bounce Plane */}
      <mesh position={[0, -3.8, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[80, 60]} />
        <meshStandardMaterial ref={floorMatRef} />
      </mesh>

      {/* Active Center Stage Floor Pool */}
      {floorGlowTex && (
        <mesh position={[0, -3.79, 0.5]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[14, 10]} />
          <meshBasicMaterial
            ref={floorGlowMatRef}
            map={floorGlowTex}
            transparent
            opacity={isLight ? 0.08 : 0.2}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Subtle Architectural Floor Rings */}
      <mesh position={[0, -3.785, -1.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[5.4, 5.43, 96]} />
        <meshBasicMaterial
          ref={ringMat1Ref}
          transparent
          opacity={isLight ? 0.08 : 0.18}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, -3.785, -1.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[8.8, 8.83, 96]} />
        <meshBasicMaterial
          ref={ringMat2Ref}
          transparent
          opacity={isLight ? 0.05 : 0.12}
          depthWrite={false}
        />
      </mesh>
    </>
  );
}

function CameraRig({ isModalOpen, isCardHovered }) {
  const { size, pointer } = useThree();

  // Keep state.pointer synced even when hovering sibling CSS3D <Html> card DOM
  useEffect(() => {
    const onPointerMove = (e) => {
      if (isModalOpen) return;
      pointer.set(
        (e.clientX / Math.max(1, size.width)) * 2 - 1,
        -(e.clientY / Math.max(1, size.height)) * 2 + 1
      );
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, [isModalOpen, pointer, size.width, size.height]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const aspect = size.width / Math.max(1, size.height);
    // Pull camera back on narrow portrait viewports so monoliths fit comfortably
    const baseZ = aspect < 0.7 ? 22.0 : aspect < 1.0 ? 18.5 : 16.2;
    const parallaxFactor = isCardHovered ? 0.35 : 1.0;
    const targetX = isModalOpen ? 0 : state.pointer.x * 0.25 * parallaxFactor;
    const targetY = isModalOpen ? 0 : state.pointer.y * 0.14 * parallaxFactor;
    easing.damp3(state.camera.position, [targetX, targetY, baseZ], 0.25, dt);
    state.camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function Scene({
  portfolioData,
  activeIndex,
  setActiveIndex,
  onInspectProject,
  isModalOpen = false,
  isCardHovered = false,
  dragOffsetRef,
  isDraggingRef,
  wasDraggedRef,
  onCardHoverChange,
  reducedMotion = false,
  onWebGLFallback,
}) {
  const mode = portfolioData.mode || 'dark';
  const themeConfig = getActiveTheme(portfolioData.theme, mode);
  const isLight = mode === 'light';
  const activeProject = portfolioData.projects?.[activeIndex];
  const cleanupContextListenerRef = useRef(null);

  useEffect(() => {
    return () => {
      cleanupContextListenerRef.current?.();
    };
  }, []);

  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 16.2], fov: 32 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        cleanupContextListenerRef.current?.();
        const canvas = gl?.domElement;
        if (!canvas) return;
        const handleContextLost = (e) => {
          e.preventDefault();
          onWebGLFallback?.();
        };
        canvas.addEventListener('webglcontextlost', handleContextLost);
        cleanupContextListenerRef.current = () => {
          canvas.removeEventListener('webglcontextlost', handleContextLost);
        };
      }}
    >
      <SceneEnvironment
        themeConfig={themeConfig}
        isLight={isLight}
        activeAccent={activeProject?.accent}
      />

      {/* Floating Sparkles */}
      <Sparkles
        count={isLight ? 45 : 65}
        scale={[24, 14, 12]}
        size={isLight ? 1.5 : 2}
        speed={0.25}
        opacity={isLight ? 0.35 : 0.45}
        color={themeConfig.sparkle}
      />

      <CameraRig isModalOpen={isModalOpen} isCardHovered={isCardHovered} />

      <ProjectGallery
        projects={portfolioData.projects}
        activeIndex={activeIndex}
        setActiveIndex={setActiveIndex}
        onInspectProject={onInspectProject}
        isModalOpen={isModalOpen}
        themeConfig={themeConfig}
        mode={mode}
        dragOffsetRef={dragOffsetRef}
        isDraggingRef={isDraggingRef}
        wasDraggedRef={wasDraggedRef}
        onCardHoverChange={onCardHoverChange}
        reducedMotion={reducedMotion}
      />

      {/* CRT scanline/vignette in dark mode */}
      {!isLight && <CRTEffect />}
    </Canvas>
  );
}
