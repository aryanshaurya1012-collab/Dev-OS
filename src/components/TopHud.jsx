import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon, Search, Box, LayoutGrid, EyeOff } from 'lucide-react';
import { THEMES } from '../data/portfolio';

export default function TopHud({
  portfolioData,
  currentTheme,
  isLight,
  viewMode = '3d',
  isVisitorMode = false,
  isSharedView = false,
  onToggleMode,
  onToggleViewMode,
  onExitVisitorMode,
  onSelectTheme,
  onOpenCommand,
  onResetWork,
  onOpenProfile,
  onOpenContact,
}) {
  return (
    <header className="absolute top-0 left-0 right-0 z-20 px-4 sm:px-10 py-3.5 sm:py-4 flex flex-wrap md:grid md:grid-cols-[1fr_auto_1fr] items-center gap-3 pointer-events-none">
      {/* Left: Brand, Mode Switcher, Theme Pills, View Toggle & Command Trigger */}
      <div className="flex items-center gap-2 sm:gap-2.5 pointer-events-auto justify-self-start">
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
          onClick={onToggleMode}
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
              onClick={() => onSelectTheme(t.id)}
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

        {/* 3D / Grid View Toggle */}
        <button
          type="button"
          onClick={onToggleViewMode}
          title={viewMode === '3d' ? 'Switch to 2D Grid View' : 'Switch to 3D Stage View'}
          aria-label={viewMode === '3d' ? 'Switch to 2D Grid View' : 'Switch to 3D Stage View'}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-mono uppercase tracking-wider transition-all cursor-pointer ${
            isLight
              ? 'bg-white/90 border-zinc-300 text-zinc-800 hover:text-black hover:border-zinc-900 shadow-sm'
              : 'bg-black/45 border-white/15 text-white/75 hover:text-white hover:border-white/40'
          }`}
        >
          {viewMode === '3d' ? <LayoutGrid size={12} /> : <Box size={12} />}
          <span className="hidden xl:inline">{viewMode === '3d' ? 'Grid' : '3D'}</span>
        </button>

        {/* Command Palette Trigger */}
        <button
          type="button"
          onClick={onOpenCommand}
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
        className={`order-2 md:order-3 ml-auto md:ml-0 flex items-center gap-3 sm:gap-5 text-xs tracking-[0.22em] uppercase pointer-events-auto font-mono transition-colors justify-self-end ${
          isLight ? 'text-zinc-950 font-bold' : 'text-white/85 font-medium'
        }`}
      >
        {isVisitorMode && !isSharedView && (
          <button
            type="button"
            onClick={onExitVisitorMode}
            className={`px-3 py-1 rounded-full border text-[10px] tracking-[0.16em] uppercase font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              isLight
                ? 'bg-zinc-950 text-white border-zinc-950 hover:bg-black shadow-sm'
                : 'bg-amber-400 text-black border-amber-300 hover:bg-amber-300 shadow-sm'
            }`}
          >
            <EyeOff size={11} />
            <span>Exit Preview</span>
          </button>
        )}

        <button
          type="button"
          onClick={onResetWork}
          className={`transition cursor-pointer ${
            isLight ? 'text-zinc-950 hover:text-black font-bold' : 'hover:text-white'
          }`}
        >
          Work
        </button>
        <button
          type="button"
          onClick={onOpenProfile}
          title="Open Profile (P)"
          className={`transition cursor-pointer ${
            isLight ? 'text-zinc-950 hover:text-black font-bold' : 'hover:text-white'
          }`}
        >
          Profile
        </button>
        <button
          type="button"
          onClick={onOpenContact}
          title="Open Contact (C)"
          className={`transition cursor-pointer ${
            isLight ? 'text-zinc-950 hover:text-black font-bold' : 'hover:text-white'
          }`}
        >
          Contact
        </button>
      </nav>
    </header>
  );
}
