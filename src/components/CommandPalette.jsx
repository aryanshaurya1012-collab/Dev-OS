import { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Layers,
  ArrowUpRight,
  Palette,
  Sun,
  Moon,
  User,
  Mail,
  Sparkles,
  Play,
  Pause,
  CornerDownLeft,
  Box,
  LayoutGrid,
} from 'lucide-react';
import { THEMES } from '../data/portfolio';

export default function CommandPalette({
  isOpen,
  onClose,
  projects = [],
  currentThemeId,
  onSelectProject,
  onInspectProject,
  onSelectTheme,
  mode = 'dark',
  onToggleMode,
  viewMode = '3d',
  onToggleViewMode,
  isVisitorMode = false,
  isAutoPlay,
  onToggleAutoPlay,
  onOpenProfile,
  onOpenContact,
  onOpenEditor,
}) {
  const isLight = mode === 'light';
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIdx(0);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isOpen]);

  const items = useMemo(() => {
    const projectItems = projects.flatMap((proj, idx) => [
      {
        id: `focus-${proj.id || idx}`,
        group: 'Projects',
        label: proj.title,
        subtitle: `${proj.category || 'CASE STUDY'} · Focus 3D Card`,
        accent: proj.accent,
        icon: Layers,
        keywords: `${proj.title} ${proj.category} ${(proj.tech || []).join(' ')}`,
        run: () => {
          onSelectProject(idx);
          onClose();
        },
      },
      {
        id: `inspect-${proj.id || idx}`,
        group: 'Case Studies',
        label: `Inspect: ${proj.title}`,
        subtitle: 'Open full architectural case study',
        accent: proj.accent,
        icon: ArrowUpRight,
        keywords: `inspect case study ${proj.title} ${proj.description}`,
        run: () => {
          onSelectProject(idx);
          onInspectProject(idx);
          onClose();
        },
      },
    ]);

    const actionItems = [
      {
        id: 'act-mode',
        group: 'Actions',
        label: isLight ? 'Switch to Dark Obsidian Mode' : 'Switch to Light Editorial Mode',
        subtitle: 'Shortcut: M',
        icon: isLight ? Moon : Sun,
        keywords: 'theme light dark mode toggle appearance',
        run: () => {
          onToggleMode();
          onClose();
        },
      },
      {
        id: 'act-view-mode',
        group: 'Actions',
        label:
          viewMode === '3d'
            ? 'Switch to 2D Grid View'
            : 'Switch to 3D Stage View',
        subtitle: 'Toggle layout mode',
        icon: viewMode === '3d' ? LayoutGrid : Box,
        keywords: 'grid 3d view layout cards gallery',
        run: () => {
          onToggleViewMode?.();
          onClose();
        },
      },
      {
        id: 'act-autoplay',
        group: 'Actions',
        label: isAutoPlay ? 'Pause Auto-Showcase' : 'Start Auto-Showcase Tour',
        subtitle: 'Cycle through monoliths automatically',
        icon: isAutoPlay ? Pause : Play,
        keywords: 'play pause autoplay showcase presentation tour',
        run: () => {
          onToggleAutoPlay();
          onClose();
        },
      },
      {
        id: 'act-profile',
        group: 'Actions',
        label: 'Open Architect Profile',
        subtitle: 'Shortcut: P',
        icon: User,
        keywords: 'profile bio skills github linkedin',
        run: () => {
          onClose();
          onOpenProfile();
        },
      },
      {
        id: 'act-contact',
        group: 'Actions',
        label: 'Open Direct Contact',
        subtitle: 'Shortcut: C',
        icon: Mail,
        keywords: 'contact email message inquiry',
        run: () => {
          onClose();
          onOpenContact();
        },
      },
      ...(!isVisitorMode
        ? [
            {
              id: 'act-editor',
              group: 'Actions',
              label: 'Open Portfolio Maker Studio',
              subtitle: 'Shortcut: E',
              icon: Sparkles,
              keywords: 'editor studio customize export json',
              run: () => {
                onClose();
                onOpenEditor();
              },
            },
          ]
        : []),
    ];

    const themeItems = Object.values(THEMES).map((t) => ({
      id: `theme-${t.id}`,
      group: 'Atmosphere',
      label: `Theme: ${t.name}`,
      subtitle: currentThemeId === t.id ? 'Currently active' : 'Switch 3D lighting & palette',
      accent: t.pillColor,
      icon: Palette,
      keywords: `theme color ${t.name} ${t.id}`,
      run: () => {
        onSelectTheme(t.id);
        onClose();
      },
    }));

    const all = [...projectItems, ...actionItems, ...themeItems];
    const q = query.trim().toLowerCase();
    if (!q) return all;
    return all.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [
    projects,
    query,
    isLight,
    viewMode,
    isVisitorMode,
    isAutoPlay,
    currentThemeId,
    onSelectProject,
    onInspectProject,
    onToggleMode,
    onToggleViewMode,
    onToggleAutoPlay,
    onOpenProfile,
    onOpenContact,
    onOpenEditor,
    onSelectTheme,
    onClose,
  ]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIdx((prev) => (items.length ? (prev + 1) % items.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIdx((prev) =>
          items.length ? (prev - 1 + items.length) % items.length : 0
        );
      } else if (e.key === 'Enter' && items[selectedIdx]) {
        e.preventDefault();
        items[selectedIdx].run();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, items, selectedIdx, onClose]);

  useEffect(() => {
    const activeEl = listRef.current?.querySelector(`[data-idx="${selectedIdx}"]`);
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [selectedIdx]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className={`absolute inset-0 cursor-pointer ${
              isLight ? 'bg-black/35 backdrop-blur-sm' : 'bg-black/75 backdrop-blur-xl'
            }`}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className={`relative z-10 w-full max-w-xl rounded-2xl border shadow-2xl overflow-hidden font-sans ${
              isLight
                ? 'bg-white border-zinc-300 text-zinc-950'
                : 'bg-[#0e0b14] border-white/20 text-white'
            }`}
          >
            {/* Search Bar */}
            <div
              className={`flex items-center gap-3 px-4 py-3.5 border-b ${
                isLight ? 'border-zinc-200' : 'border-white/10'
              }`}
            >
              <Search
                size={16}
                className={isLight ? 'text-zinc-500' : 'text-zinc-400'}
              />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search projects, themes, or commands..."
                className={`flex-1 bg-transparent text-sm font-mono focus:outline-none ${
                  isLight
                    ? 'text-zinc-950 placeholder:text-zinc-400'
                    : 'text-white placeholder:text-zinc-500'
                }`}
              />
              <kbd
                className={`px-2 py-0.5 rounded text-[10px] font-mono border ${
                  isLight
                    ? 'bg-zinc-100 border-zinc-300 text-zinc-600'
                    : 'bg-white/5 border-white/15 text-zinc-400'
                }`}
              >
                ESC
              </kbd>
            </div>

            {/* Results */}
            <div ref={listRef} className="max-h-[52vh] overflow-y-auto p-2 space-y-1">
              {items.length === 0 ? (
                <div className="py-10 text-center text-xs font-mono text-zinc-500">
                  No matching projects or commands found.
                </div>
              ) : (
                items.map((item, idx) => {
                  const IconComponent = item.icon;
                  const isActive = idx === selectedIdx;
                  return (
                    <button
                      key={item.id}
                      data-idx={idx}
                      type="button"
                      onMouseEnter={() => setSelectedIdx(idx)}
                      onClick={item.run}
                      className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                        isActive
                          ? isLight
                            ? 'bg-zinc-950 text-white'
                            : 'bg-white/15 text-white'
                          : isLight
                          ? 'text-zinc-800 hover:bg-zinc-100'
                          : 'text-zinc-300 hover:bg-white/5'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${
                            isActive
                              ? 'border-white/20 bg-white/10'
                              : isLight
                              ? 'border-zinc-200 bg-zinc-50'
                              : 'border-white/10 bg-white/5'
                          }`}
                        >
                          {item.accent ? (
                            <span
                              className="w-2.5 h-2.5 rounded-full"
                              style={{ backgroundColor: item.accent }}
                            />
                          ) : (
                            <IconComponent size={14} />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold truncate">{item.label}</div>
                          <div
                            className={`text-[10px] font-mono truncate ${
                              isActive
                                ? isLight
                                  ? 'text-zinc-300'
                                  : 'text-zinc-300'
                                : 'text-zinc-500'
                            }`}
                          >
                            {item.subtitle}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`text-[9px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full ${
                            isActive
                              ? 'bg-white/15 text-white'
                              : isLight
                              ? 'bg-zinc-100 text-zinc-500'
                              : 'bg-white/5 text-zinc-500'
                          }`}
                        >
                          {item.group}
                        </span>
                        {isActive && <CornerDownLeft size={12} className="opacity-75" />}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
