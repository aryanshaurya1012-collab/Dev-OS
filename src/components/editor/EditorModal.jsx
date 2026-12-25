import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  User,
  Briefcase,
  Code2,
  Link2,
  Palette,
  LayoutTemplate,
  Download,
  RotateCcw,
  X,
} from 'lucide-react';
import ProfileTab from './ProfileTab';
import ProjectsTab from './ProjectsTab';
import SkillsTab from './SkillsTab';
import SocialsTab from './SocialsTab';
import ThemeTab from './ThemeTab';
import TemplatesTab from './TemplatesTab';
import ExportTab from './ExportTab';

export default function EditorModal({
  isOpen,
  onClose,
  portfolioData,
  setPortfolioData,
  onFocusProject,
  onResetIndex,
  onPreviewVisitor,
  onResetDefault,
  mode = 'dark',
}) {
  const isLight = (mode || portfolioData?.mode) === 'light';

  // Active Tab: 'profile' | 'projects' | 'skills' | 'socials' | 'theme' | 'templates' | 'export'
  const [activeTab, setActiveTab] = useState('profile');
  const [toastMsg, setToastMsg] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const toastTimerRef = useRef(null);
  const resetTimerRef = useRef(null);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape' && isOpen) onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, []);

  const showToast = (msg) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 2500);
  };

  const handleResetClick = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
      resetTimerRef.current = setTimeout(() => setConfirmReset(false), 3000);
      return;
    }
    setConfirmReset(false);
    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    onResetDefault();
    showToast('Restored default showcase');
  };

  const inputCls = isLight
    ? 'w-full bg-zinc-50 border border-zinc-300 rounded-xl px-3.5 py-2 text-xs font-mono text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 transition-colors font-medium'
    : 'w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-xs font-mono text-white placeholder:text-zinc-600 focus:outline-none focus:border-amber-400/80 focus:ring-1 focus:ring-amber-400/40 transition-colors';

  const labelCls = `block font-sans text-xs uppercase tracking-wider mb-1.5 font-bold ${
    isLight ? 'text-zinc-900' : 'text-zinc-400'
  }`;

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    {
      id: 'projects',
      label: `Projects (${portfolioData.projects?.length || 0})`,
      icon: Briefcase,
    },
    {
      id: 'skills',
      label: `Skills (${portfolioData.skills?.length || 0})`,
      icon: Code2,
    },
    { id: 'socials', label: 'Socials', icon: Link2 },
    { id: 'theme', label: 'Theme & Style', icon: Palette },
    { id: 'templates', label: 'Starter Presets', icon: LayoutTemplate },
    { id: 'export', label: 'Import / Export', icon: Download },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className={`absolute inset-0 cursor-pointer ${
              isLight ? 'bg-black/40 backdrop-blur-md' : 'bg-black/85 backdrop-blur-2xl'
            }`}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 15 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className={`relative z-10 w-[95vw] max-w-5xl h-[88vh] border rounded-3xl p-5 sm:p-8 shadow-2xl font-sans flex flex-col justify-between overflow-hidden select-none ${
              isLight
                ? 'bg-white border-zinc-200 text-zinc-950 shadow-[0_25px_70px_rgba(0,0,0,0.18)]'
                : 'bg-[#0d0a12] border-white/20 text-[#e0e0e0] shadow-2xl'
            }`}
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: isLight ? '#ffffff' : '#0d0a12',
              color: isLight ? '#09090b' : '#f4f4f5',
            }}
          >
            {/* Studio Header */}
            <div
              className={`flex items-center justify-between pb-5 border-b shrink-0 ${
                isLight ? 'border-black/10' : 'border-white/10'
              }`}
            >
              <div>
                <h3
                  className={`font-serif text-2xl sm:text-3xl tracking-tight flex items-center gap-2.5 ${
                    isLight ? 'text-zinc-950 font-medium' : 'text-white'
                  }`}
                >
                  <Sparkles
                    size={22}
                    className={isLight ? 'text-purple-600' : 'text-amber-400'}
                  />
                  <span>Portfolio Maker Studio</span>
                </h3>
                <p
                  className={`font-sans text-xs uppercase tracking-widest mt-1 ${
                    isLight ? 'text-zinc-600 font-medium' : 'text-zinc-400'
                  }`}
                >
                  Real-Time 3D Engine &amp; Creative Portfolio Configurator
                </p>
              </div>

              <div className="flex items-center gap-2 sm:gap-3">
                <button
                  type="button"
                  onClick={handleResetClick}
                  className={`font-sans text-xs px-3 py-1.5 rounded-full border transition-all flex items-center gap-1.5 cursor-pointer ${
                    confirmReset
                      ? 'bg-rose-500 text-white border-rose-500 font-semibold'
                      : isLight
                      ? 'text-zinc-700 hover:text-black border-black/15 hover:border-black'
                      : 'text-zinc-400 hover:text-white border-white/10 hover:border-white'
                  }`}
                  title="Reset to default showcase portfolio"
                >
                  <RotateCcw size={13} />
                  <span className="hidden sm:inline">
                    {confirmReset ? 'Confirm Reset?' : 'Reset Default'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className={`p-2 rounded-full border transition-all cursor-pointer ${
                    isLight
                      ? 'text-zinc-700 hover:text-black border-black/15 hover:border-black'
                      : 'text-zinc-400 hover:text-white border-white/10 hover:border-white'
                  }`}
                  aria-label="Close Editor"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Navigation Tabs Bar */}
            <div
              className={`flex items-center gap-1 sm:gap-2 py-3 border-b overflow-x-auto shrink-0 scrollbar-none ${
                isLight ? 'border-black/10' : 'border-white/10'
              }`}
            >
              {tabs.map((tab) => {
                const IconComponent = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-3 py-1.5 rounded-xl font-sans text-xs font-medium tracking-wide flex items-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
                      isActive
                        ? isLight
                          ? 'bg-zinc-900 text-white shadow-sm'
                          : 'bg-white text-black shadow-md'
                        : isLight
                        ? 'text-zinc-600 hover:text-black hover:bg-black/5'
                        : 'text-zinc-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <IconComponent size={14} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tab Body Container */}
            <div className="flex-1 overflow-y-auto py-6 pr-1 space-y-6">
              {activeTab === 'profile' && (
                <ProfileTab
                  portfolioData={portfolioData}
                  setPortfolioData={setPortfolioData}
                  isLight={isLight}
                  inputCls={inputCls}
                  labelCls={labelCls}
                  showToast={showToast}
                />
              )}

              {activeTab === 'projects' && (
                <ProjectsTab
                  portfolioData={portfolioData}
                  setPortfolioData={setPortfolioData}
                  onFocusProject={onFocusProject}
                  isLight={isLight}
                  inputCls={inputCls}
                  labelCls={labelCls}
                  showToast={showToast}
                />
              )}

              {activeTab === 'skills' && (
                <SkillsTab
                  portfolioData={portfolioData}
                  setPortfolioData={setPortfolioData}
                  isLight={isLight}
                  inputCls={inputCls}
                  labelCls={labelCls}
                  showToast={showToast}
                />
              )}

              {activeTab === 'socials' && (
                <SocialsTab
                  portfolioData={portfolioData}
                  setPortfolioData={setPortfolioData}
                  isLight={isLight}
                  inputCls={inputCls}
                  labelCls={labelCls}
                />
              )}

              {activeTab === 'theme' && (
                <ThemeTab
                  portfolioData={portfolioData}
                  setPortfolioData={setPortfolioData}
                  isLight={isLight}
                  labelCls={labelCls}
                  showToast={showToast}
                />
              )}

              {activeTab === 'templates' && (
                <TemplatesTab
                  setPortfolioData={setPortfolioData}
                  onResetIndex={onResetIndex}
                  isLight={isLight}
                  showToast={showToast}
                />
              )}

              {activeTab === 'export' && (
                <ExportTab
                  portfolioData={portfolioData}
                  setPortfolioData={setPortfolioData}
                  onPreviewVisitor={onPreviewVisitor}
                  isLight={isLight}
                  inputCls={inputCls}
                  labelCls={labelCls}
                  showToast={showToast}
                />
              )}
            </div>

            {/* Toast Alert positioned cleanly above footer */}
            <AnimatePresence>
              {toastMsg && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="pointer-events-none absolute bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-zinc-900 text-white text-xs font-mono border border-white/20 shadow-xl flex items-center gap-2 whitespace-nowrap"
                >
                  <Sparkles size={13} className="text-amber-400" />
                  <span>{toastMsg}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Studio Bottom Bar */}
            <div
              className={`pt-4 border-t flex items-center justify-between shrink-0 text-xs ${
                isLight ? 'border-black/10' : 'border-white/10'
              }`}
            >
              <div className="flex items-center gap-2 font-mono text-[11px] text-zinc-500">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>DEV-OS STUDIO // AUTO-SAVED TO LOCALSTORAGE</span>
              </div>

              <button
                type="button"
                onClick={onClose}
                className={`px-6 py-2 rounded-full font-sans text-xs uppercase tracking-widest font-semibold transition-all cursor-pointer shadow-md ${
                  isLight
                    ? 'bg-zinc-900 text-white hover:bg-black'
                    : 'bg-white text-black hover:bg-zinc-200'
                }`}
              >
                Done / Return to 3D View
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
