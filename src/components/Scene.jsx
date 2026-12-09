import React, { useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import { easing } from 'maath';
import * as THREE from 'three';
import ProjectGallery from './ProjectGallery';
import CRTEffect from './CRTEffect';
import { getActiveTheme } from '../data/portfolio';

// Dynamic Scene Environment, Lighting & Floor Atmosphere Updater
function SceneEnvironment({ themeConfig, isLight }) {
  const { scene } = useThree();
  const ambientLightRef = useRef(null);
  const keyLightRef = useRef(null);
  const rimLightRef = useRef(null);
  const spotLightRef = useRef(null);
  const floorMatRef = useRef(null);
  const initializedRef = useRef(false);

  // Set initial colors/intensities once so subsequent theme/mode changes damp smoothly
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    scene.background = new THREE.Color(themeConfig.bgHex);
    scene.fog = new THREE.Fog(themeConfig.fogHex, 18, 52);

    if (ambientLightRef.current) {
      ambientLightRef.current.intensity = isLight ? 2.0 : 1.1;
    }
    if (keyLightRef.current) {
      keyLightRef.current.color.set(themeConfig.keyLight);
      keyLightRef.current.intensity = isLight ? 2.8 : 3.5;
    }
    if (rimLightRef.current) {
      rimLightRef.current.color.set(themeConfig.rimLight);
      rimLightRef.current.intensity = isLight ? 2.0 : 2.8;
    }
    if (spotLightRef.current) {
      spotLightRef.current.color.set(themeConfig.spotLight);
      spotLightRef.current.intensity = isLight ? 2.2 : 3.0;
    }
    if (floorMatRef.current) {
      floorMatRef.current.color.set(themeConfig.floorColor);
      floorMatRef.current.roughness = themeConfig.roughness ?? (isLight ? 0.4 : 0.3);
      floorMatRef.current.metalness = themeConfig.metalness ?? (isLight ? 0.1 : 0.6);
    }
  }, [scene, themeConfig, isLight]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);

    if (scene.background instanceof THREE.Color) {
      easing.dampC(scene.background, themeConfig.bgHex, 0.25, dt);
    }
    if (scene.fog instanceof THREE.Fog) {
      easing.dampC(scene.fog.color, themeConfig.fogHex, 0.25, dt);
    }

    if (ambientLightRef.current) {
      easing.damp(ambientLightRef.current, 'intensity', isLight ? 2.0 : 1.1, 0.25, dt);
    }
    if (keyLightRef.current) {
      easing.dampC(keyLightRef.current.color, themeConfig.keyLight, 0.25, dt);
      easing.damp(keyLightRef.current, 'intensity', isLight ? 2.8 : 3.5, 0.25, dt);
    }
    if (rimLightRef.current) {
      easing.dampC(rimLightRef.current.color, themeConfig.rimLight, 0.25, dt);
      easing.damp(rimLightRef.current, 'intensity', isLight ? 2.0 : 2.8, 0.25, dt);
    }
    if (spotLightRef.current) {
      easing.dampC(spotLightRef.current.color, themeConfig.spotLight, 0.25, dt);
      easing.damp(spotLightRef.current, 'intensity', isLight ? 2.2 : 3.0, 0.25, dt);
    }
    if (floorMatRef.current) {
      easing.dampC(floorMatRef.current.color, themeConfig.floorColor, 0.25, dt);
      easing.damp(
        floorMatRef.current,
        'roughness',
        themeConfig.roughness ?? (isLight ? 0.4 : 0.3),
        0.25,
        dt
      );
      easing.damp(
        floorMatRef.current,
        'metalness',
        themeConfig.metalness ?? (isLight ? 0.1 : 0.6),
        0.25,
        dt
      );
    }
  });

  return (
    <>
      <ambientLight ref={ambientLightRef} color="#ffffff" />
      <directionalLight ref={keyLightRef} position={[7, 8, 8]} />
      <directionalLight ref={rimLightRef} position={[-7, -4, 6]} />
      <spotLight ref={spotLightRef} position={[0, 10, 8]} angle={0.6} penumbra={1} />

      {/* Studio Floor Bounce Plane */}
      <mesh position={[0, -3.8, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[70, 50]} />
        <meshStandardMaterial ref={floorMatRef} />
      </mesh>
    </>
  );
}

function CameraRig({ isModalOpen }) {
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const targetX = isModalOpen ? 0 : state.pointer.x * 0.45;
    const targetY = isModalOpen ? 0 : state.pointer.y * 0.25;
    easing.damp3(state.camera.position, [targetX, targetY, 14.5], 0.25, dt);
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
}) {
  const mode = portfolioData.mode || 'dark';
  const themeConfig = getActiveTheme(portfolioData.theme, mode);
  const isLight = mode === 'light';

  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 14.5], fov: 32 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
    >
      <SceneEnvironment themeConfig={themeConfig} isLight={isLight} />

      {/* Floating Sparkles */}
      <Sparkles
        count={isLight ? 40 : 60}
        scale={[24, 14, 12]}
        size={isLight ? 1.5 : 2}
        speed={0.25}
        opacity={isLight ? 0.35 : 0.45}
        color={themeConfig.sparkle}
      />

      <CameraRig isModalOpen={isModalOpen} />

      <ProjectGallery
        projects={portfolioData.projects}
        activeIndex={activeIndex}
        setActiveIndex={setActiveIndex}
        onInspectProject={onInspectProject}
        isModalOpen={isModalOpen}
        themeConfig={themeConfig}
        mode={mode}
      />

      {/* CRT scanline/vignette in dark mode */}
      {!isLight && <CRTEffect />}
    </Canvas>
  );
}
