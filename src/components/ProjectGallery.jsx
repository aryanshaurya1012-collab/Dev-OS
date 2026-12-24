import React, { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { easing } from 'maath';
import ProjectCard3D from './ProjectCard3D';

export default function ProjectGallery({
  projects = [],
  activeIndex = 0,
  setActiveIndex,
  onInspectProject,
  isModalOpen = false,
  themeConfig,
  mode = 'dark',
  dragOffsetRef,
  isDraggingRef,
  wasDraggedRef,
  onCardHoverChange,
  reducedMotion = false,
}) {
  const smoothIndex = useRef(activeIndex);
  const continuousTargetRef = useRef(activeIndex);
  const prevActiveRef = useRef(activeIndex);
  const prevLengthRef = useRef(projects.length);

  // Track shortest-path continuous angle around the ring, resyncing when project count changes
  useEffect(() => {
    const len = projects.length;
    if (len !== prevLengthRef.current) {
      const safeIndex = len > 0 ? Math.min(Math.max(0, activeIndex), len - 1) : 0;
      prevLengthRef.current = len;
      continuousTargetRef.current = safeIndex;
      smoothIndex.current = safeIndex;
      prevActiveRef.current = safeIndex;
      return;
    }

    if (len >= 3) {
      let step = activeIndex - prevActiveRef.current;
      if (step > len / 2) step -= len;
      if (step < -len / 2) step += len;
      continuousTargetRef.current += step;
    } else {
      continuousTargetRef.current = activeIndex;
    }
    prevActiveRef.current = activeIndex;
  }, [activeIndex, projects.length]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const dragging = Boolean(isDraggingRef?.current);
    const targetIndex = continuousTargetRef.current + (dragOffsetRef?.current ?? 0);
    easing.damp(smoothIndex, 'current', targetIndex, dragging ? 0.05 : 0.22, dt);
  });

  if (!projects.length) return null;

  return (
    // y = 0.10 provides optimal vertical balance: clear breathing room below the top heading and above bottom controls
    <group position={[0, 0.10, 0]}>
      {projects.map((project, index) => (
        <ProjectCard3D
          key={project.id || index}
          project={project}
          index={index}
          totalProjects={projects.length}
          smoothIndex={smoothIndex}
          spacing={5.5}
          onSelectProject={setActiveIndex}
          onInspectProject={onInspectProject}
          isModalOpen={isModalOpen}
          wasDraggedRef={wasDraggedRef}
          onHoverChange={onCardHoverChange}
          reducedMotion={reducedMotion}
          themeConfig={themeConfig}
          mode={mode}
        />
      ))}
    </group>
  );
}
