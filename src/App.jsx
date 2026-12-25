import React, { useState, useEffect, useRef, useCallback, lazy, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon, Play, Pause, Search } from 'lucide-react';
import Scene from './components/Scene';
import ProfileDrawer from './components/ProfileDrawer';
import ContactModal from './components/ContactModal';
import CaseStudyModal from './components/CaseStudyModal';
import { defaultPortfolioData, THEMES, getActiveTheme } from './data/portfolio';

const EditorModal = lazy(() => import('./components/EditorModal'));
const CommandPalette = lazy(() => import('./components/CommandPalette'));

const STORAGE_KEY = 'devos_showcase_v4';

function parseHashState() {
  try {
    const raw = window.location.hash.replace(/^#/, '');
    if (!raw) return {};
    const params = new URLSearchParams(raw);
    return {
      project: params.get('project'),
      theme: params.get('theme'),
      mode: params.get('mode'),
    };
  } catch {
    return {};
  }
}

export default function App() {
  const initialHashRef = useRef(parseHashState());

  const [portfolioData, setPortfolioData] = useState(() => {
    let base = defaultPortfolioData;
    try {
      // Purge legacy storage keys to guarantee no old user data persists
      localStorage.removeItem('devos_portfolio_v2');
      localStorage.removeItem('devos_portfolio_data');
      localStorage.removeItem('portfolio_maker_data');
      localStorage.removeItem('devos_showcase_v3');

      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (
          parsed?.projects?.length &&
          !parsed?.name?.toLowerCase().includes('shaurya') &&
          !parsed?.name?.toLowerCase().includes('aryan')
        ) {
          base = parsed;
        }
      }
    } catch {
      base = defaultPortfolioData;
    }

    const hash = initialHashRef.current;
    const resolvedMode =
      hash.mode === 'light' || hash.mode === 'dark' ? hash.mode : base.mode;
    return {
      ...base,
      theme: getActiveTheme(hash.theme || base.theme, resolvedMode).id,
      mode: resolvedMode,
    };
  });

  const [activeIndex, setActiveIndex] = useState(() => {
    const targetProject = initialHashRef.current.project;
    if (!targetProject || !portfolioData.projects?.length) return 0;
    const idx = portfolioData.projects.findIndex(
      (p) =>
        p.id === targetProject ||
        p.title?.toLowerCase() === targetProject.toLowerCase()
    );
    return idx >= 0 ? idx : 0;
  });

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [inspectedIndex, setInspectedIndex] = useState(null);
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

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(portfolioData));
    } catch (e) {
      console.error(e);
    }
  }, [portfolioData]);

  // Listen for prefers-reduced-motion changes
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const mode = portfolioData.mode || 'dark';
  const isLight = mode === 'light';
  const currentTheme = getActiveTheme(portfolioData.theme, mode);
  const projects = portfolioData.projects || [];
  const totalProjects = projects.length || 1;
  const activeProject = projects[activeIndex] || projects[0];
  const inspectedProject =
    inspectedIndex !== null ? projects[inspectedIndex] || null : null;
  const isAnyModalOpen =
    isEditorOpen ||
    isProfileOpen ||
    isContactOpen ||
    isCommandOpen ||
    Boolean(inspectedProject);

  // Sync active project, theme & mode to URL hash for clean shareable deep links
  useEffect(() => {
    try {
      const params = new URLSearchParams();
      if (activeProject?.id) params.set('project', activeProject.id);
      params.set('theme', currentTheme.id);
      params.set('mode', mode);
      const nextHash = `#${params.toString()}`;
      if (window.location.hash !== nextHash) {
        window.history.replaceState(null, '', nextHash);
      }
    } catch {
      // Ignore history API restrictions in embedded contexts
    }
  }, [activeProject?.id, currentTheme.id, mode]);

  // Auto-Showcase tour timer (pauses on hover, drag, or open modals)
  useEffect(() => {
    if (!isAutoPlay || isAnyModalOpen || isStageHovered || totalProjects <= 1) return;
    const id = setInterval(() => {
      if (!isDraggingRef.current) {
        setActiveIndex((prev) => (prev + 1) % totalProjects);
      }
    }, 4500);
    return () => clearInterval(id);
  }, [isAutoPlay, isAnyModalOpen, isStageHovered, totalProjects]);

  const toggleMode = () => {
    setPortfolioData((prev) => ({
      ...prev,
      mode: prev.mode === 'light' ? 'dark' : 'light',
    }));
  };

  const goNext = useCallback(() => {
    setActiveIndex((prev) =>
      totalProjects >= 3
        ? (prev + 1) % totalProjects
        : Math.min(totalProjects - 1, prev + 1)
    );
  }, [totalProjects]);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) =>
      totalProjects >= 3
        ? (prev - 1 + totalProjects) % totalProjects
        : Math.max(0, prev - 1)
    );
  }, [totalProjects]);

  // Clamp activeIndex & inspectedIndex if project count changes
  useEffect(() => {
    if (activeIndex >= totalProjects) {
      setActiveIndex(Math.max(0, totalProjects - 1));
    }
    if (inspectedIndex !== null && inspectedIndex >= projects.length) {
      setInspectedIndex(projects.length > 0 ? projects.length - 1 : null);
    }
  }, [totalProjects, projects.length, activeIndex, inspectedIndex]);

  // Smooth Wheel, Keyboard & Touch Navigation
  useEffect(() => {
    const handleWheel = (e) => {
      if (isAnyModalOpen) return;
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
      // Global Cmd/Ctrl + K Command Palette shortcut
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandOpen((prev) => !prev);
        return;
      }

      if (isAnyModalOpen) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === '/') {
        e.preventDefault();
        setIsCommandOpen(true);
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
        setInspectedIndex(activeIndex);
      } else if (e.key === 'm' || e.key === 'M') {
        toggleMode();
      } else if (e.key === 'p' || e.key === 'P') {
        setIsProfileOpen(true);
      } else if (e.key === 'c' || e.key === 'C') {
        setIsContactOpen(true);
      } else if (e.key === 'e' || e.key === 'E') {
        setIsEditorOpen(true);
      }
    };

    // Touch Swipe Gesture Navigation
    let touchStartX = 0;
    let touchStartY = 0;

    const handleTouchStart = (e) => {
      if (isAnyModalOpen) return;
      touchStartX = e.changedTouches[0].screenX;
      touchStartY = e.changedTouches[0].screenY;
    };

    const handleTouchEnd = (e) => {
      if (isAnyModalOpen) return;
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
  }, [isAnyModalOpen, totalProjects, activeIndex, goNext, goPrev]);

  // Tactile Horizontal Pointer Drag-to-Scrub on 3D Stage
  const handleStagePointerDown = (e) => {
    if (isAnyModalOpen || e.button !== 0) return;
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
  };

  const handleInspectProject = (proj) => {
    const idx = projects.findIndex((p) => p.id === proj?.id);
    setInspectedIndex(idx >= 0 ? idx : activeIndex);
  };

  return (
    <div
      className={`fixed inset-0 w-screen h-screen overflow-hidden select-none transition-colors duration-700 ${
        isLight ? 'text-zinc-900' : 'text-white'
      }`}
      style={{ background: currentTheme.cssBg }}
    >
      {/* Screen-reader live announcement for active project changes */}
      <div className="sr-only" aria-live="polite">
        {activeProject ? `Active project ${activeIndex + 1} of ${totalProjects}: ${activeProject.title}` : ''}
      </div>

      {/* 3D WebGL Background Canvas */}
      <div
        className="absolute inset-0 z-0"
        onPointerDown={handleStagePointerDown}
      >
        <Scene
          portfolioData={portfolioData}
          activeIndex={activeIndex}
          setActiveIndex={setActiveIndex}
          onInspectProject={handleInspectProject}
          isModalOpen={isAnyModalOpen}
          isCardHovered={isStageHovered}
          dragOffsetRef={dragOffsetRef}
          isDraggingRef={isDraggingRef}
          wasDraggedRef={wasDraggedRef}
          onCardHoverChange={setIsStageHovered}
          reducedMotion={reducedMotion}
        />
      </div>

      {/* Top Editorial HUD Header */}
      <header className="absolute top-0 left-0 right-0 z-20 px-4 sm:px-10 py-3.5 sm:py-4 flex flex-wrap md:grid md:grid-cols-[1fr_auto_1fr] items-center gap-3 pointer-events-none">
        {/* Left: Brand, Mode Switcher, Command Trigger & 5 Color Theme Pills */}
        <div className="flex items-center gap-2 sm:gap-3 pointer-events-auto justify-self-start">
          <span
            className={`text-[11px] sm:text-xs tracking-[0.25em] uppercase font-mono transition-colors ${
              isLight ? 'text-zinc-950 font-bold' : 'text-white/80 font-medium'
            }`}
          >
            Dev-OS © 2026
          </span>

          {/* Light / Dark Mode Toggle */}
          <button
            type="button"
            onClick={toggleMode}
            title={isLight ? 'Switch to Dark Mode (M)' : 'Switch to Light Mode (M)'}
            className={`p-1.5 sm:p-2 rounded-full border transition-all cursor-pointer flex items-center justify-center ${
              isLight
                ? 'bg-white hover:bg-zinc-100 border-zinc-300 text-zinc-950 shadow-sm'
                : 'bg-black/50 hover:bg-black/80 border-white/20 text-amber-300'
            }`}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={isLight ? 'moon' : 'sun'}
                initial={{ rotate: -45, opacity: 0, scale: 0.7 }}
                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                exit={{ rotate: 45, opacity: 0, scale: 0.7 }}
                transition={{ duration: 0.18 }}
                className="flex items-center justify-center"
              >
                {isLight ? (
                  <Moon size={13} className="text-zinc-950" />
                ) : (
                  <Sun size={13} />
                )}
              </motion.span>
            </AnimatePresence>
          </button>

          {/* 5 Theme Color Aroma Switcher Pills */}
          <div
            className={`flex items-center gap-1.5 sm:gap-2 border rounded-full px-2.5 sm:px-3 py-1 sm:py-1.5 backdrop-blur-md transition-colors ${
              isLight
                ? 'bg-white/90 border-zinc-300 shadow-sm'
                : 'bg-black/45 border-white/15'
            }`}
          >
            {Object.values(THEMES).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setPortfolioData((prev) => ({ ...prev, theme: t.id }))}
                title={t.name}
                aria-label={t.name}
                className={`w-3.5 h-3.5 rounded-full transition-all duration-200 cursor-pointer ${
                  currentTheme.id === t.id
                    ? isLight
                      ? 'scale-125 ring-2 ring-zinc-950 ring-offset-1 ring-offset-white'
                      : 'scale-125 ring-2 ring-white ring-offset-1 ring-offset-black'
                    : 'opacity-55 hover:opacity-100 hover:scale-110'
                }`}
                style={{ backgroundColor: t.pillColor }}
              />
            ))}
          </div>

          {/* Command Palette Trigger */}
          <button
            type="button"
            onClick={() => setIsCommandOpen(true)}
            title="Command Palette (Ctrl/Cmd + K or /)"
            className={`hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-mono transition-all cursor-pointer ${
              isLight
                ? 'bg-white/90 border-zinc-300 text-zinc-700 hover:text-black hover:border-zinc-900 shadow-sm'
                : 'bg-black/45 border-white/15 text-white/70 hover:text-white hover:border-white/40'
            }`}
          >
            <Search size={11} />
            <span>⌘K</span>
          </button>
        </div>

        {/* Center Top Identity Heading */}
        <div className="order-3 md:order-2 w-full md:w-auto text-center pointer-events-auto px-2 sm:px-4 transition-all duration-300 justify-self-center">
          <h1
            className={`font-serif text-base sm:text-xl md:text-2xl tracking-[0.22em] uppercase leading-tight transition-colors duration-300 ${
              isLight ? 'text-zinc-950 font-bold' : 'text-white drop-shadow-md font-normal'
            }`}
          >
            {portfolioData.name}
          </h1>
          <p
            className="text-[9px] sm:text-[11px] tracking-[0.26em] uppercase font-mono mt-0.5 transition-colors duration-300"
            style={{
              color: isLight ? currentTheme.accentText : currentTheme.accent,
              fontWeight: isLight ? '700' : '500',
            }}
          >
            {portfolioData.role}
          </p>
        </div>

        {/* Right Interactive Navigation */}
        <nav
          className={`order-2 md:order-3 ml-auto md:ml-0 flex items-center gap-4 sm:gap-6 text-xs tracking-[0.22em] uppercase pointer-events-auto font-mono transition-colors justify-self-end ${
            isLight ? 'text-zinc-950 font-bold' : 'text-white/85 font-medium'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              setIsProfileOpen(false);
              setIsContactOpen(false);
              setInspectedIndex(null);
              setIsEditorOpen(false);
              setIsCommandOpen(false);
              setActiveIndex(0);
            }}
            className={`transition cursor-pointer ${
              isLight ? 'text-zinc-950 hover:text-black font-bold' : 'hover:text-white'
            }`}
          >
            Work
          </button>
          <button
            type="button"
            onClick={() => setIsProfileOpen(true)}
            title="Open Profile (P)"
            className={`transition cursor-pointer ${
              isLight ? 'text-zinc-950 hover:text-black font-bold' : 'hover:text-white'
            }`}
          >
            Profile
          </button>
          <button
            type="button"
            onClick={() => setIsContactOpen(true)}
            title="Open Contact (C)"
            className={`transition cursor-pointer ${
              isLight ? 'text-zinc-950 hover:text-black font-bold' : 'hover:text-white'
            }`}
          >
            Contact
          </button>
        </nav>
      </header>

      {/* Bottom Interactive Carousel Controls & Builder Bar */}
      <footer className="absolute bottom-4 sm:bottom-5 left-0 right-0 z-20 px-4 sm:px-10 flex items-end justify-between pointer-events-none">
        {/* Left: Active Card Indicator Dots + Auto-Showcase Toggle */}
        <div
          className={`hidden sm:flex items-center gap-3 pointer-events-auto border backdrop-blur-md px-3.5 py-2 rounded-full transition-colors ${
            isLight
              ? 'bg-white/90 border-zinc-300 shadow-sm text-zinc-950'
              : 'bg-black/45 border-white/15 text-white/70'
          }`}
        >
          <button
            type="button"
            onClick={() => setIsAutoPlay((prev) => !prev)}
            title={isAutoPlay ? 'Pause Auto-Showcase' : 'Start Auto-Showcase'}
            className={`p-1 rounded-full transition-colors cursor-pointer ${
              isAutoPlay
                ? isLight
                  ? 'bg-zinc-950 text-white'
                  : 'bg-white text-black'
                : isLight
                ? 'text-zinc-700 hover:bg-zinc-200'
                : 'text-white/70 hover:bg-white/15'
            }`}
            aria-label={isAutoPlay ? 'Pause Auto-Showcase' : 'Play Auto-Showcase'}
          >
            {isAutoPlay ? <Pause size={10} /> : <Play size={10} />}
          </button>

          <span
            className={`text-[11px] tracking-[0.2em] uppercase font-mono ${
              isLight ? 'font-bold text-zinc-950' : 'font-medium'
            }`}
          >
            GALLERY
          </span>
          <div className="flex items-center gap-1.5">
            {projects.map((proj, idx) => (
              <button
                key={proj.id || idx}
                type="button"
                onClick={() => {
                  setIsAutoPlay(false);
                  setActiveIndex(idx);
                }}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  activeIndex === idx
                    ? 'w-6'
                    : isLight
                    ? 'w-2 bg-zinc-400 hover:bg-zinc-700'
                    : 'w-2 bg-white/30 hover:bg-white/60'
                }`}
                style={{
                  backgroundColor:
                    activeIndex === idx ? proj.accent || currentTheme.accent : undefined,
                }}
                title={`${String(idx + 1).padStart(2, '0')} — ${proj.title}`}
              />
            ))}
          </div>
          <span
            className={`text-[10px] font-mono tabular-nums ${
              isLight ? 'text-zinc-600 font-bold' : 'text-white/50'
            }`}
          >
            {String(activeIndex + 1).padStart(2, '0')}/{String(totalProjects).padStart(2, '0')}
          </span>
        </div>

        {/* Center: Mobile Dots + Prev / Edit Portfolio / Next Controls + Subtle Gesture Hint */}
        <div className="mx-auto flex flex-col items-center gap-2 pointer-events-auto">
          <div className="flex sm:hidden items-center gap-1.5 px-3 py-1 rounded-full border backdrop-blur-md bg-black/35 border-white/15">
            {projects.map((proj, idx) => (
              <button
                key={proj.id || idx}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  activeIndex === idx ? 'w-5' : 'w-1.5 bg-white/40'
                }`}
                style={{
                  backgroundColor:
                    activeIndex === idx ? proj.accent || currentTheme.accent : undefined,
                }}
                aria-label={`Project ${idx + 1}`}
              />
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setIsAutoPlay(false);
                goPrev();
              }}
              disabled={totalProjects <= 1 || (totalProjects < 3 && activeIndex === 0)}
              className={`w-10 h-10 rounded-full border transition flex items-center justify-center cursor-pointer disabled:cursor-not-allowed ${
                isLight
                  ? 'bg-white border-zinc-300 text-zinc-950 font-bold disabled:opacity-25 hover:bg-zinc-950 hover:text-white shadow-sm'
                  : 'bg-black/50 border-white/20 text-white disabled:opacity-30 hover:bg-white hover:text-black'
              }`}
              aria-label="Previous Project"
            >
              ←
            </button>

            <button
              type="button"
              onClick={() => setIsEditorOpen(true)}
              title="Open Portfolio Studio (E)"
              className={`px-7 py-2.5 rounded-full border text-xs tracking-[0.22em] uppercase transition-all duration-300 cursor-pointer shadow-lg ${
                isLight
                  ? 'bg-white border-zinc-300 text-zinc-950 font-bold hover:bg-zinc-950 hover:text-white'
                  : 'bg-black/65 border-white/20 text-white font-semibold hover:bg-white hover:text-black'
              }`}
              style={{
                borderColor: `${currentTheme.accent}80`,
              }}
            >
              ✦ Edit Portfolio
            </button>

            <button
              type="button"
              onClick={() => {
                setIsAutoPlay(false);
                goNext();
              }}
              disabled={
                totalProjects <= 1 ||
                (totalProjects < 3 && activeIndex === totalProjects - 1)
              }
              className={`w-10 h-10 rounded-full border transition flex items-center justify-center cursor-pointer disabled:cursor-not-allowed ${
                isLight
                  ? 'bg-white border-zinc-300 text-zinc-950 font-bold disabled:opacity-25 hover:bg-zinc-950 hover:text-white shadow-sm'
                  : 'bg-black/50 border-white/20 text-white disabled:opacity-30 hover:bg-white hover:text-black'
              }`}
              aria-label="Next Project"
            >
              →
            </button>
          </div>

          <span
            className={`hidden md:inline-flex items-center text-[10px] tracking-[0.22em] uppercase font-mono border backdrop-blur-md px-3.5 py-1 rounded-full transition-opacity duration-300 ${
              isAnyModalOpen
                ? 'opacity-0 pointer-events-none'
                : isLight
                ? 'bg-white/85 border-zinc-200/90 text-zinc-700 font-semibold shadow-sm'
                : 'bg-black/50 border-white/10 text-white/75'
            }`}
          >
            Drag · Scroll · ⌘K Palette · Space to Inspect
          </span>
        </div>

        {/* Right: Active Project Quick Label */}
        <div className="hidden sm:flex items-center justify-end pointer-events-auto">
          <button
            type="button"
            onClick={() => setInspectedIndex(activeIndex)}
            title="Inspect Active Case Study"
            className={`text-[11px] tracking-[0.22em] uppercase font-mono flex items-center gap-2 px-3.5 py-2 rounded-full border backdrop-blur-md transition-colors cursor-pointer ${
              isLight
                ? 'text-zinc-950 font-bold bg-white/90 border-zinc-300 hover:border-zinc-950 shadow-sm'
                : 'text-white/80 font-medium bg-black/45 border-white/15 hover:border-white/40 hover:text-white'
            }`}
          >
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: activeProject?.accent || currentTheme.accent }}
            />
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={activeProject?.id || activeIndex}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
              >
                ACTIVE // {activeProject?.title || 'PROJECT'}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </footer>

      {/* Profile Slide-Over Drawer */}
      <ProfileDrawer
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        portfolioData={portfolioData}
        mode={mode}
      />

      {/* Contact Direct Modal */}
      <ContactModal
        isOpen={isContactOpen}
        onClose={() => setIsContactOpen(false)}
        portfolioData={portfolioData}
        mode={mode}
      />

      {/* Case Study Modal */}
      <CaseStudyModal
        isOpen={Boolean(inspectedProject)}
        onClose={() => setInspectedIndex(null)}
        project={inspectedProject}
        projectIndex={inspectedIndex ?? activeIndex}
        totalProjects={totalProjects}
        onNavigateProject={(nextIdx) => {
          setInspectedIndex(nextIdx);
          setActiveIndex(nextIdx);
        }}
        mode={mode}
      />

      {/* Lazy-Loaded Command Palette */}
      <Suspense fallback={null}>
        <CommandPalette
          isOpen={isCommandOpen}
          onClose={() => setIsCommandOpen(false)}
          projects={projects}
          currentThemeId={currentTheme.id}
          onSelectProject={(idx) => {
            setIsAutoPlay(false);
            setActiveIndex(idx);
          }}
          onInspectProject={(idx) => setInspectedIndex(idx)}
          onSelectTheme={(themeId) =>
            setPortfolioData((prev) => ({ ...prev, theme: themeId }))
          }
          mode={mode}
          onToggleMode={toggleMode}
          isAutoPlay={isAutoPlay}
          onToggleAutoPlay={() => setIsAutoPlay((prev) => !prev)}
          onOpenProfile={() => setIsProfileOpen(true)}
          onOpenContact={() => setIsContactOpen(true)}
          onOpenEditor={() => setIsEditorOpen(true)}
        />
      </Suspense>

      {/* Lazy-Loaded SaaS Portfolio Maker Studio */}
      <Suspense fallback={null}>
        <EditorModal
          isOpen={isEditorOpen}
          onClose={() => setIsEditorOpen(false)}
          portfolioData={portfolioData}
          setPortfolioData={setPortfolioData}
          onFocusProject={(idx) => {
            setIsAutoPlay(false);
            setActiveIndex(idx);
            setIsEditorOpen(false);
          }}
          onResetIndex={() => {
            setIsAutoPlay(false);
            setActiveIndex(0);
          }}
          onResetDefault={() => {
            localStorage.removeItem(STORAGE_KEY);
            setPortfolioData(defaultPortfolioData);
            setActiveIndex(0);
          }}
          mode={mode}
        />
      </Suspense>
    </div>
  );
}
