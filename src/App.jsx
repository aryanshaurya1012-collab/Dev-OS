import { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import Scene from './components/Scene';
import SceneErrorBoundary from './components/SceneErrorBoundary';
import FallbackGallery2D from './components/FallbackGallery2D';
import TopHud from './components/TopHud';
import BottomHud from './components/BottomHud';
import ProfileDrawer from './components/ProfileDrawer';
import ContactModal from './components/ContactModal';
import CaseStudyModal from './components/CaseStudyModal';
import { usePortfolioState } from './hooks/usePortfolioState';
import { useStageNavigation } from './hooks/useStageNavigation';

const EditorModal = lazy(() => import('./components/editor/EditorModal'));
const CommandPalette = lazy(() => import('./components/CommandPalette'));

export default function App() {
  const {
    portfolioData,
    setPortfolioData,
    activeIndex,
    setActiveIndex,
    mode,
    isLight,
    currentTheme,
    projects,
    totalProjects,
    activeProject,
    toggleMode,
    setTheme,
    resetDefault,
    isVisitorMode,
    setIsVisitorMode,
    isSharedView,
    viewMode,
    toggleViewMode,
  } = usePortfolioState();

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [inspectedIndex, setInspectedIndex] = useState(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const inspectedProject =
    inspectedIndex !== null ? projects[inspectedIndex] || null : null;
  const isAnyModalOpen =
    isEditorOpen ||
    isProfileOpen ||
    isContactOpen ||
    isCommandOpen ||
    Boolean(inspectedProject);

  useEffect(() => {
    if (inspectedIndex !== null && inspectedIndex >= projects.length) {
      setInspectedIndex(projects.length > 0 ? projects.length - 1 : null);
    }
  }, [projects.length, inspectedIndex]);

  const handleInspectActive = useCallback(() => {
    setInspectedIndex(activeIndex);
  }, [activeIndex]);

  const handleToggleCommand = useCallback((forceState) => {
    setIsCommandOpen((prev) => (typeof forceState === 'boolean' ? forceState : !prev));
  }, []);

  const nav = useStageNavigation({
    totalProjects,
    activeIndex,
    setActiveIndex,
    isAnyModalOpen,
    isVisitorMode,
    viewMode,
    onInspectActive: handleInspectActive,
    onToggleMode: toggleMode,
    onOpenProfile: useCallback(() => setIsProfileOpen(true), []),
    onOpenContact: useCallback(() => setIsContactOpen(true), []),
    onOpenEditor: useCallback(() => setIsEditorOpen(true), []),
    onToggleCommand: handleToggleCommand,
  });

  const handleInspectProject = useCallback(
    (proj) => {
      const idx = projects.findIndex((p) => p.id === proj?.id);
      setInspectedIndex(idx >= 0 ? idx : activeIndex);
    },
    [projects, activeIndex]
  );

  const fallbackProps = {
    projects,
    activeIndex,
    setActiveIndex,
    onInspectProject: handleInspectProject,
    themeConfig: currentTheme,
    mode,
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
        {activeProject
          ? `Active project ${activeIndex + 1} of ${totalProjects}: ${activeProject.title}`
          : ''}
      </div>

      {/* 3D WebGL Stage or 2D Grid View / WebGL Fallback */}
      <div className="absolute inset-0 z-0" onPointerDown={nav.handleStagePointerDown}>
        {webglFailed || viewMode === 'grid' ? (
          <FallbackGallery2D {...fallbackProps} />
        ) : (
          <SceneErrorBoundary fallbackProps={fallbackProps}>
            <Scene
              portfolioData={portfolioData}
              activeIndex={activeIndex}
              setActiveIndex={setActiveIndex}
              onInspectProject={handleInspectProject}
              isModalOpen={isAnyModalOpen}
              isCardHovered={nav.isStageHovered}
              dragOffsetRef={nav.dragOffsetRef}
              isDraggingRef={nav.isDraggingRef}
              wasDraggedRef={nav.wasDraggedRef}
              onCardHoverChange={nav.setIsStageHovered}
              reducedMotion={nav.reducedMotion}
              onWebGLFallback={() => setWebglFailed(true)}
            />
          </SceneErrorBoundary>
        )}
      </div>

      <TopHud
        portfolioData={portfolioData}
        currentTheme={currentTheme}
        isLight={isLight}
        viewMode={viewMode}
        isVisitorMode={isVisitorMode}
        isSharedView={isSharedView}
        onToggleMode={toggleMode}
        onToggleViewMode={toggleViewMode}
        onExitVisitorMode={() => setIsVisitorMode(false)}
        onSelectTheme={setTheme}
        onOpenCommand={() => setIsCommandOpen(true)}
        onResetWork={() => {
          setIsProfileOpen(false);
          setIsContactOpen(false);
          setInspectedIndex(null);
          setIsEditorOpen(false);
          setIsCommandOpen(false);
          setActiveIndex(0);
        }}
        onOpenProfile={() => setIsProfileOpen(true)}
        onOpenContact={() => setIsContactOpen(true)}
      />

      <BottomHud
        projects={projects}
        activeIndex={activeIndex}
        totalProjects={totalProjects}
        activeProject={activeProject}
        currentTheme={currentTheme}
        isLight={isLight}
        isAutoPlay={nav.isAutoPlay}
        isAnyModalOpen={isAnyModalOpen}
        isVisitorMode={isVisitorMode}
        onToggleAutoPlay={() => nav.setIsAutoPlay((prev) => !prev)}
        onSelectIndex={(idx) => {
          nav.setIsAutoPlay(false);
          setActiveIndex(idx);
        }}
        onPrev={() => {
          nav.setIsAutoPlay(false);
          nav.goPrev();
        }}
        onNext={() => {
          nav.setIsAutoPlay(false);
          nav.goNext();
        }}
        onOpenEditor={() => setIsEditorOpen(true)}
        onInspectActive={handleInspectActive}
      />

      <ProfileDrawer
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        portfolioData={portfolioData}
        mode={mode}
      />

      <ContactModal
        isOpen={isContactOpen}
        onClose={() => setIsContactOpen(false)}
        portfolioData={portfolioData}
        mode={mode}
      />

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

      <Suspense fallback={null}>
        <CommandPalette
          isOpen={isCommandOpen}
          onClose={() => setIsCommandOpen(false)}
          projects={projects}
          currentThemeId={currentTheme.id}
          onSelectProject={(idx) => {
            nav.setIsAutoPlay(false);
            setActiveIndex(idx);
          }}
          onInspectProject={(idx) => setInspectedIndex(idx)}
          onSelectTheme={setTheme}
          mode={mode}
          onToggleMode={toggleMode}
          viewMode={viewMode}
          onToggleViewMode={toggleViewMode}
          isVisitorMode={isVisitorMode}
          isAutoPlay={nav.isAutoPlay}
          onToggleAutoPlay={() => nav.setIsAutoPlay((prev) => !prev)}
          onOpenProfile={() => setIsProfileOpen(true)}
          onOpenContact={() => setIsContactOpen(true)}
          onOpenEditor={() => setIsEditorOpen(true)}
        />
      </Suspense>

      <Suspense fallback={null}>
        <EditorModal
          isOpen={isEditorOpen}
          onClose={() => setIsEditorOpen(false)}
          portfolioData={portfolioData}
          setPortfolioData={setPortfolioData}
          onFocusProject={(idx) => {
            nav.setIsAutoPlay(false);
            setActiveIndex(idx);
            setIsEditorOpen(false);
          }}
          onResetIndex={() => {
            nav.setIsAutoPlay(false);
            setActiveIndex(0);
          }}
          onPreviewVisitor={() => {
            setIsEditorOpen(false);
            setIsVisitorMode(true);
          }}
          onResetDefault={resetDefault}
          mode={mode}
        />
      </Suspense>
    </div>
  );
}
