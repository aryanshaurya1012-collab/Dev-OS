import { Sun, Moon } from 'lucide-react';
import { THEMES, getActiveTheme } from '../../data/portfolio';

export default function ThemeTab({
  portfolioData,
  setPortfolioData,
  isLight,
  labelCls,
  showToast,
}) {
  const handleThemeChange = (themeKey) => {
    setPortfolioData((prev) => ({ ...prev, theme: themeKey }));
    showToast(`Applied ${THEMES[themeKey]?.name || themeKey} theme`);
  };

  const handleModeToggle = (targetMode) => {
    setPortfolioData((prev) => ({ ...prev, mode: targetMode }));
    showToast(`Switched to ${targetMode} mode`);
  };

  const activeThemeId = getActiveTheme(portfolioData.theme).id;

  return (
    <div className="space-y-6">
      {/* Mode Selector */}
      <div>
        <label className={labelCls}>Display Mode</label>
        <div className="grid grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => handleModeToggle('dark')}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between ${
              !isLight
                ? 'bg-white/10 border-white text-white shadow-lg'
                : 'bg-black/[0.02] border-black/10 text-zinc-500 hover:border-black/30'
            }`}
          >
            <div className="flex items-center gap-3">
              <Moon size={18} className="text-amber-400" />
              <div>
                <span className="font-sans text-xs font-semibold block">
                  Dark Obsidian Mode
                </span>
                <span className="text-[11px] text-zinc-500">
                  Cinematic retro WebGL aesthetic
                </span>
              </div>
            </div>
            {!isLight && (
              <span className="text-[10px] font-mono font-bold text-emerald-400">
                ACTIVE
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => handleModeToggle('light')}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between ${
              isLight
                ? 'bg-zinc-900 border-zinc-900 text-white shadow-lg'
                : 'bg-white/[0.02] border-white/10 text-zinc-500 hover:border-white/30'
            }`}
          >
            <div className="flex items-center gap-3">
              <Sun size={18} className="text-amber-500" />
              <div>
                <span className="font-sans text-xs font-semibold block">
                  Light Editorial Mode
                </span>
                <span className="text-[11px] text-zinc-400">
                  Clean Swiss alabaster aesthetic
                </span>
              </div>
            </div>
            {isLight && (
              <span className="text-[10px] font-mono font-bold text-amber-300">
                ACTIVE
              </span>
            )}
          </button>
        </div>
      </div>

      {/* 5 Color Aromas */}
      <div>
        <label className={labelCls}>3D Atmosphere &amp; Color Aromas</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
          {Object.values(THEMES).map((t) => {
            const isSelected = activeThemeId === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => handleThemeChange(t.id)}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? isLight
                      ? 'bg-black/10 border-black shadow-md'
                      : 'bg-white/10 border-white shadow-lg'
                    : isLight
                    ? 'bg-black/[0.02] border-black/10 hover:border-black/30'
                    : 'bg-white/[0.02] border-white/10 hover:border-white/30'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div
                    className="w-4 h-4 rounded-full shadow-sm"
                    style={{ backgroundColor: t.pillColor }}
                  />
                  {isSelected && (
                    <span className="text-[10px] font-mono font-bold text-emerald-400">
                      ACTIVE
                    </span>
                  )}
                </div>
                <div>
                  <span className="font-sans text-xs font-semibold block">
                    {t.name}
                  </span>
                  <span className="text-[10px] text-zinc-500 font-mono">
                    {t.id}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
