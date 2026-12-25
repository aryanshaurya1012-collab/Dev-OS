import { useState, useEffect, useRef, useCallback } from 'react';

export function useStageNavigation({
  totalProjects,
  activeIndex,
  setActiveIndex,
  isAnyModalOpen,
  isVisitorMode = false,
  viewMode = '3d',
  onInspectActive,
  onToggleMode,
  onOpenProfile,
  onOpenContact,
  onOpenEditor,
  onToggleCommand,
}) {
  const [isAutoPlay, setIsAutoPlay] = useState(false);
  const [isStageHovered, setIsStageHovered] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );

  const wheelCooldown = useRef(false);
  const dragOffsetRef = useRef(0);
  const isDraggingRef = useRef(false);
  const wasDraggedRef = useRef(false);

  // Listen for prefers-reduced-motion changes
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const goNext = useCallback(() => {
    setActiveIndex((prev) =>
      totalProjects >= 3
        ? (prev + 1) % totalProjects
        : Math.min(totalProjects - 1, prev + 1)
    );
  }, [totalProjects, setActiveIndex]);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) =>
      totalProjects >= 3
        ? (prev - 1 + totalProjects) % totalProjects
        : Math.max(0, prev - 1)
    );
  }, [totalProjects, setActiveIndex]);

  // Auto-Showcase tour timer (pauses on hover, drag, or open modals)
  useEffect(() => {
    if (!isAutoPlay || isAnyModalOpen || isStageHovered || totalProjects <= 1) return;
    const id = setInterval(() => {
      if (!isDraggingRef.current) {
        setActiveIndex((prev) => (prev + 1) % totalProjects);
      }
    }, 4500);
    return () => clearInterval(id);
  }, [isAutoPlay, isAnyModalOpen, isStageHovered, totalProjects, setActiveIndex]);

  // Smooth Wheel, Keyboard & Touch Navigation
  useEffect(() => {
    const handleWheel = (e) => {
      if (isAnyModalOpen || viewMode === 'grid') return;
      if (wheelCooldown.current) return;
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(delta) < 18) return;

      wheelCooldown.current = true;
      setTimeout(() => {
        wheelCooldown.current = false;
      }, 280);

      setIsAutoPlay(false);
      if (delta > 0) {
        goNext();
      } else {
        goPrev();
      }
    };

    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onToggleCommand();
        return;
      }

      if (isAnyModalOpen) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === '/') {
        e.preventDefault();
        onToggleCommand(true);
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        setIsAutoPlay(false);
        goNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        setIsAutoPlay(false);
        goPrev();
      } else if (e.key >= '1' && e.key <= '9') {
        const idx = Number(e.key) - 1;
        if (idx < totalProjects) {
          setIsAutoPlay(false);
          setActiveIndex(idx);
        }
      } else if (e.key === ' ' || e.key === 'Enter') {
        if (tag === 'BUTTON' || tag === 'A') return;
        e.preventDefault();
        onInspectActive();
      } else if (e.key === 'm' || e.key === 'M') {
        onToggleMode();
      } else if (e.key === 'p' || e.key === 'P') {
        onOpenProfile();
      } else if (e.key === 'c' || e.key === 'C') {
        onOpenContact();
      } else if ((e.key === 'e' || e.key === 'E') && !isVisitorMode) {
        onOpenEditor();
      }
    };

    let touchStartX = 0;
    let touchStartY = 0;

    const handleTouchStart = (e) => {
      if (isAnyModalOpen || viewMode === 'grid') return;
      touchStartX = e.changedTouches[0].screenX;
      touchStartY = e.changedTouches[0].screenY;
    };

    const handleTouchEnd = (e) => {
      if (isAnyModalOpen || viewMode === 'grid') return;
      const touchEndX = e.changedTouches[0].screenX;
      const touchEndY = e.changedTouches[0].screenY;
      const diffX = touchEndX - touchStartX;
      const diffY = touchEndY - touchStartY;

      if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 40) {
        setIsAutoPlay(false);
        if (diffX < 0) {
          goNext();
        } else {
          goPrev();
        }
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: true });
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [
    isAnyModalOpen,
    isVisitorMode,
    viewMode,
    totalProjects,
    activeIndex,
    setActiveIndex,
    goNext,
    goPrev,
    onInspectActive,
    onToggleMode,
    onOpenProfile,
    onOpenContact,
    onOpenEditor,
    onToggleCommand,
  ]);

  // Tactile Horizontal Pointer Drag-to-Scrub on 3D Stage
  const handleStagePointerDown = useCallback(
    (e) => {
      if (isAnyModalOpen || viewMode === 'grid' || e.button !== 0) return;
      if (e.target.closest('button, a, input, textarea, select')) return;

      const startX = e.clientX;
      let activeDrag = false;

      const onPointerMove = (moveEvent) => {
        const dx = moveEvent.clientX - startX;
        if (!activeDrag && Math.abs(dx) > 8) {
          activeDrag = true;
          isDraggingRef.current = true;
          wasDraggedRef.current = true;
          setIsAutoPlay(false);
          document.body.style.cursor = 'grabbing';
        }
        if (activeDrag) {
          const rawOffset = -dx / 240;
          if (totalProjects >= 3) {
            dragOffsetRef.current = rawOffset;
          } else {
            const minOffset = -activeIndex - 0.35;
            const maxOffset = totalProjects - 1 - activeIndex + 0.35;
            dragOffsetRef.current = Math.max(minOffset, Math.min(maxOffset, rawOffset));
          }
        }
      };

      const onPointerUp = () => {
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('pointercancel', onPointerUp);

        if (activeDrag) {
          const rawSnapped = Math.round(activeIndex + dragOffsetRef.current);
          const snapped =
            totalProjects >= 3
              ? ((rawSnapped % totalProjects) + totalProjects) % totalProjects
              : Math.max(0, Math.min(totalProjects - 1, rawSnapped));
          setActiveIndex(snapped);
          dragOffsetRef.current = 0;
          isDraggingRef.current = false;
          document.body.style.cursor = 'auto';
          setTimeout(() => {
            wasDraggedRef.current = false;
          }, 60);
        }
      };

      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
      window.addEventListener('pointercancel', onPointerUp);
    },
    [isAnyModalOpen, viewMode, totalProjects, activeIndex, setActiveIndex]
  );

  return {
    goNext,
    goPrev,
    isAutoPlay,
    setIsAutoPlay,
    isStageHovered,
    setIsStageHovered,
    reducedMotion,
    dragOffsetRef,
    isDraggingRef,
    wasDraggedRef,
    handleStagePointerDown,
  };
}
