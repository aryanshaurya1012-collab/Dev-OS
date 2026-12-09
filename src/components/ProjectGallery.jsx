import React, { useRef } from 'react';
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

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const dragging = Boolean(isDraggingRef?.current);
    const targetIndex = activeIndex + (dragOffsetRef?.current ?? 0);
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
