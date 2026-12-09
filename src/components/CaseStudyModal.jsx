import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ExternalLink,
  Code2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Share2,
  Check,
} from 'lucide-react';

export default function CaseStudyModal({
  project,
  projectIndex = 0,
  totalProjects = 1,
  onNavigateProject,
  isOpen,
  onClose,
  mode = 'dark',
}) {
  const isLight = mode === 'light';
  const [shared, setShared] = useState(false);
  const [coverFailed, setCoverFailed] = useState(false);
  const lastProjectRef = useRef(project);
  if (project) {
    lastProjectRef.current = project;
  }
  const activeProject = project || lastProjectRef.current;

  useEffect(() => {
    setCoverFailed(false);
  }, [activeProject?.id, activeProject?.coverImage]);

  useEffect(() => {
    function handleKeyDown(e) {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && onNavigateProject && projectIndex < totalProjects - 1) {
        onNavigateProject(projectIndex + 1);
      } else if (e.key === 'ArrowLeft' && onNavigateProject && projectIndex > 0) {
        onNavigateProject(projectIndex - 1);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, onNavigateProject, projectIndex, totalProjects]);

  const handleCopyBrief = async () => {
    if (!activeProject) return;
    const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
    const summary = `${activeProject.title} (${activeProject.year || '2026'}) — ${activeProject.description}${
      shareUrl ? `\n${shareUrl}` : ''
    }`;
    try {
      await navigator.clipboard.writeText(summary);
      setShared(true);
      setTimeout(() => setShared(false), 1800);
    } catch {
      setShared(true);
      setTimeout(() => setShared(false), 1800);
    }
  };

  const techList = Array.isArray(activeProject?.tech) ? activeProject.tech : [];
  const paddedIndex = String(projectIndex + 1).padStart(2, '0');
  const paddedTotal = String(totalProjects).padStart(2, '0');

  return (
    <AnimatePresence>
      {isOpen && activeProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className={`absolute inset-0 cursor-pointer ${
              isLight ? 'bg-black/40 backdrop-blur-md' : 'bg-black/80 backdrop-blur-2xl'
            }`}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 20 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className={`relative z-10 w-full max-w-2xl max-h-[85vh] overflow-y-auto border rounded-3xl p-7 sm:p-10 shadow-2xl font-sans select-none ${
              isLight
                ? 'bg-white border-zinc-200 text-zinc-950 shadow-[0_25px_70px_rgba(0,0,0,0.18)]'
                : 'bg-[#0d0a12] border-white/20 text-[#e0e0e0] shadow-2xl'
            }`}
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: isLight ? '#ffffff' : '#0d0a12',
              color: isLight ? '#09090b' : '#f4f4f5',
              boxShadow: isLight
                ? `0 25px 70px -10px ${activeProject.accent}30`
                : `0 25px 70px -10px ${activeProject.accent}40`,
            }}
          >
            {/* Header */}
            <div
              className={`flex items-center justify-between pb-5 border-b ${
                isLight ? 'border-zinc-200' : 'border-white/10'
              }`}
            >
              <div className="flex items-center gap-2.5 flex-wrap">
                <span
                  className={`font-mono text-xs font-bold tracking-wider ${
                    isLight ? 'text-zinc-900' : 'text-white/75'
                  }`}
                >
                  {paddedIndex} // {paddedTotal}
                </span>
                <span
                  className="px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider border"
                  style={{
                    backgroundColor: `${activeProject.accent}20`,
                    borderColor: `${activeProject.accent}60`,
                    color: isLight ? '#000000' : activeProject.accent || '#f59e0b',
                  }}
                >
                  {activeProject.category || 'CASE STUDY'}
                </span>
                <span
                  className={`font-mono text-xs font-bold ${
                    isLight ? 'text-zinc-700' : 'text-zinc-500'
                  }`}
                >
                  {activeProject.year || '2026'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyBrief}
                  title="Copy Project Brief"
                  className={`px-3 py-1.5 rounded-full border text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    isLight
                      ? 'text-zinc-800 hover:text-black border-zinc-300 hover:border-black bg-zinc-100 hover:bg-zinc-200'
                      : 'text-zinc-300 hover:text-white border-white/10 hover:border-white/40 bg-white/5'
                  }`}
                >
                  {shared ? (
                    <>
                      <Check size={13} className="text-emerald-500" />
                      <span className="text-emerald-500">Copied</span>
                    </>
                  ) : (
                    <>
                      <Share2 size={13} />
                      <span className="hidden sm:inline">Share</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className={`p-2 rounded-full border transition-all cursor-pointer ${
                    isLight
                      ? 'text-zinc-800 hover:text-black border-zinc-300 hover:border-black bg-zinc-100 hover:bg-zinc-200'
                      : 'text-zinc-400 hover:text-white border-white/10 hover:border-white'
                  }`}
                  aria-label="Close Case Study"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeProject.id || projectIndex}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                {/* Title & Accent Glow */}
                <div className="py-6 space-y-3">
                  <div className="flex items-baseline justify-between gap-3 flex-wrap">
                    <h2
                      className={`font-serif text-3xl sm:text-5xl font-normal tracking-tight leading-tight ${
                        isLight ? 'text-zinc-950 font-medium' : 'text-white'
                      }`}
                    >
                      {activeProject.title}
                    </h2>
                    {activeProject.metric && (
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-mono font-bold border ${
                          isLight
                            ? 'bg-zinc-100 border-zinc-300 text-zinc-900'
                            : 'bg-white/10 border-white/20 text-white'
                        }`}
                      >
                        {activeProject.metric}
                      </span>
                    )}
                  </div>

                  <p
                    className={`font-sans text-sm sm:text-base leading-relaxed font-normal ${
                      isLight ? 'text-zinc-800' : 'text-zinc-300'
                    }`}
                  >
                    {activeProject.description}
                  </p>

                  {activeProject.coverImage && !coverFailed && (
                    <div
                      className={`mt-4 rounded-2xl overflow-hidden border max-h-56 ${
                        isLight ? 'border-zinc-200 bg-zinc-100' : 'border-white/15 bg-black/40'
                      }`}
                    >
                      <img
                        src={activeProject.coverImage}
                        alt={activeProject.title}
                        onError={() => setCoverFailed(true)}
                        className="w-full h-52 object-cover"
                      />
                    </div>
                  )}
                </div>

                {/* Architecture Highlights */}
                <div
                  className={`py-6 border-t space-y-4 ${
                    isLight ? 'border-zinc-200' : 'border-white/10'
                  }`}
                >
                  <h4
                    className={`font-sans text-xs uppercase tracking-widest font-bold ${
                      isLight ? 'text-zinc-900' : 'text-zinc-400'
                    }`}
                  >
                    Architecture &amp; Key Innovations
                  </h4>
                  <div className="space-y-3 font-sans text-xs sm:text-sm">
                    {(activeProject.highlights || [
                      'High-performance real-time rendering architecture designed for 60+ FPS fidelity.',
                      'Zero-latency state synchronization with reactive physical material pipelines.',
                      'Modular design system with strict type safety and accessible interaction layers.',
                    ]).map((highlight, idx) => (
                      <div
                        key={idx}
                        className={`flex items-start gap-2.5 p-3 rounded-xl border ${
                          isLight
                            ? 'bg-zinc-50 border-zinc-200 text-zinc-900 font-medium'
                            : 'bg-white/[0.02] border-white/5 text-zinc-300'
                        }`}
                      >
                        <CheckCircle2
                          size={16}
                          className="shrink-0 mt-0.5"
                          style={{ color: activeProject.accent || '#f59e0b' }}
                        />
                        <span>{highlight}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tech Arsenal */}
                <div
                  className={`py-6 border-t space-y-3 ${
                    isLight ? 'border-zinc-200' : 'border-white/10'
                  }`}
                >
                  <h4
                    className={`font-sans text-xs uppercase tracking-widest font-bold ${
                      isLight ? 'text-zinc-900' : 'text-zinc-400'
                    }`}
                  >
                    Engine &amp; Technologies
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {techList.map((tech) => (
                      <span
                        key={tech}
                        className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold border ${
                          isLight
                            ? 'text-zinc-900 bg-zinc-100 border-zinc-300'
                            : 'text-zinc-200 bg-white/5 border-white/10'
                        }`}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Action Links */}
                <div
                  className={`pt-6 border-t flex flex-wrap gap-3 ${
                    isLight ? 'border-zinc-200' : 'border-white/10'
                  }`}
                >
                  {activeProject.liveUrl && (
                    <a
                      href={activeProject.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className={`flex-1 py-3 px-5 rounded-full font-sans text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg ${
                        isLight
                          ? 'bg-zinc-950 text-white hover:bg-black'
                          : 'bg-white text-black hover:bg-zinc-200'
                      }`}
                    >
                      <span>Launch Live Protocol</span>
                      <ExternalLink size={14} />
                    </a>
                  )}

                  {activeProject.sourceUrl && (
                    <a
                      href={activeProject.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className={`flex-1 py-3 px-5 rounded-full font-sans text-xs font-bold uppercase tracking-wider border transition-all flex items-center justify-center gap-2 cursor-pointer ${
                        isLight
                          ? 'bg-zinc-100 hover:bg-zinc-200 border-zinc-300 text-zinc-950'
                          : 'bg-white/5 hover:bg-white/10 border-white/15 text-zinc-300 hover:text-white'
                      }`}
                    >
                      <Code2 size={14} />
                      <span>Inspect Source</span>
                    </a>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Case Study Carousel Stepper */}
            {totalProjects > 1 && onNavigateProject && (
              <div
                className={`mt-6 pt-5 border-t flex items-center justify-between ${
                  isLight ? 'border-zinc-200' : 'border-white/10'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onNavigateProject(Math.max(0, projectIndex - 1))}
                  disabled={projectIndex === 0}
                  className={`px-3.5 py-2 rounded-full border text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
                    isLight
                      ? 'border-zinc-300 hover:border-zinc-950 text-zinc-900 bg-zinc-50'
                      : 'border-white/15 hover:border-white/40 text-zinc-300 hover:text-white bg-white/5'
                  }`}
                >
                  <ChevronLeft size={14} />
                  <span>Prev Study</span>
                </button>

                <span
                  className={`text-[10px] font-mono uppercase tracking-widest ${
                    isLight ? 'text-zinc-500 font-bold' : 'text-zinc-500'
                  }`}
                >
                  ← / → Keys to Browse
                </span>

                <button
                  type="button"
                  onClick={() =>
                    onNavigateProject(Math.min(totalProjects - 1, projectIndex + 1))
                  }
                  disabled={projectIndex === totalProjects - 1}
                  className={`px-3.5 py-2 rounded-full border text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
                    isLight
                      ? 'border-zinc-300 hover:border-zinc-950 text-zinc-900 bg-zinc-50'
                      : 'border-white/15 hover:border-white/40 text-zinc-300 hover:text-white bg-white/5'
                  }`}
                >
                  <span>Next Study</span>
                  <ChevronRight size={14} />
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
