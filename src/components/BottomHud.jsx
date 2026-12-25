import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause } from 'lucide-react';

export default function BottomHud({
  projects,
  activeIndex,
  totalProjects,
  activeProject,
  currentTheme,
  isLight,
  isAutoPlay,
  isAnyModalOpen,
  isVisitorMode = false,
  onToggleAutoPlay,
  onSelectIndex,
  onPrev,
  onNext,
  onOpenEditor,
  onInspectActive,
}) {
  return (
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
          onClick={onToggleAutoPlay}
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
              onClick={() => onSelectIndex(idx)}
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

      {/* Center: Mobile Dots + Prev / (Edit Portfolio) / Next Controls + Frosted Gesture Hint */}
      <div className="mx-auto flex flex-col items-center gap-2 pointer-events-auto">
        <div className="flex sm:hidden items-center gap-1.5 px-3 py-1 rounded-full border backdrop-blur-md bg-black/35 border-white/15">
          {projects.map((proj, idx) => (
            <button
              key={proj.id || idx}
              type="button"
              onClick={() => onSelectIndex(idx)}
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
            onClick={onPrev}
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

          {!isVisitorMode && (
            <button
              type="button"
              onClick={onOpenEditor}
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
          )}

          <button
            type="button"
            onClick={onNext}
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
          onClick={onInspectActive}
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
  );
}
