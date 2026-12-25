import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

function FallbackCard2D({
  project,
  index,
  totalProjects,
  isActive,
  isLight,
  themeConfig,
  onSelect,
  onInspect,
  cardRef,
}) {
  const [coverFailed, setCoverFailed] = useState(false);

  useEffect(() => {
    setCoverFailed(false);
  }, [project?.coverImage]);

  const techList = Array.isArray(project?.tech) ? project.tech : [];
  const hasCover = Boolean(project?.coverImage?.trim()) && !coverFailed;
  const paddedIndex = String(index + 1).padStart(2, '0');
  const paddedTotal = String(totalProjects).padStart(2, '0');

  return (
    <article
      ref={cardRef}
      onClick={() => {
        if (isActive) {
          onInspect(project);
        } else {
          onSelect(index);
        }
      }}
      className={`snap-center shrink-0 w-[310px] sm:w-[370px] rounded-[22px] p-[6px] border transition-all duration-300 cursor-pointer select-none ${
        isActive
          ? isLight
            ? 'scale-100 border-zinc-300 bg-white/95 shadow-[0_24px_55px_rgba(0,0,0,0.16)]'
            : 'scale-100 border-white/25 shadow-[0_28px_70px_rgba(0,0,0,0.85)]'
          : isLight
          ? 'scale-[0.93] opacity-75 border-zinc-200/80 bg-white/85 hover:opacity-95'
          : 'scale-[0.93] opacity-70 border-white/10 hover:opacity-95'
      }`}
      style={
        isLight
          ? undefined
          : {
              backgroundColor: themeConfig?.cardMeshColor || '#1c1626',
              backgroundImage:
                'linear-gradient(145deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.02) 45%, rgba(0,0,0,0.28) 100%)',
            }
      }
    >
      <div
        className={`h-[440px] sm:h-[480px] rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden border ${
          isLight
            ? 'bg-white border-zinc-200/80 text-zinc-950'
            : 'bg-[#0a080e] border-white/10 text-white'
        }`}
      >
        {/* Accent Glow */}
        <div
          className={`absolute -top-20 -right-20 w-44 h-44 rounded-full blur-3xl pointer-events-none ${
            isLight ? 'opacity-20' : 'opacity-35'
          }`}
          style={{ backgroundColor: project.accent || themeConfig?.accent || '#a78bfa' }}
        />

        {/* Header & Typography */}
        <div className="relative z-10">
          <div
            className={`flex items-center justify-between pb-3.5 mb-4 border-b ${
              isLight ? 'border-zinc-200' : 'border-white/15'
            }`}
          >
            <span
              className={`font-mono text-xs tracking-[0.2em] font-bold ${
                isLight ? 'text-zinc-950' : 'text-white/90'
              }`}
            >
              {paddedIndex} // {paddedTotal}
            </span>

            <div className="flex items-center gap-2">
              <span
                className="px-2.5 py-0.5 rounded-full text-[11px] font-sans font-bold tracking-wider uppercase border"
                style={{
                  backgroundColor: isLight ? `${project.accent}25` : `${project.accent}18`,
                  borderColor: isLight ? `${project.accent}80` : `${project.accent}45`,
                  color: isLight ? '#09090b' : project.accent,
                }}
              >
                {project.category || 'CASE STUDY'}
              </span>
              <span
                className={`font-mono text-[11px] font-bold ${
                  isLight ? 'text-zinc-800' : 'text-zinc-400'
                }`}
              >
                {project.year || '2026'}
              </span>
            </div>
          </div>

          <h2
            className={`font-serif text-4xl tracking-tight leading-none mb-3 ${
              isLight ? 'text-zinc-950 font-bold' : 'text-white font-normal'
            }`}
          >
            {project.title}
          </h2>

          <p
            className={`font-sans text-[13px] leading-relaxed line-clamp-3 ${
              isLight ? 'text-zinc-900 font-medium' : 'text-zinc-300'
            }`}
          >
            {project.description}
          </p>
        </div>

        {/* Cover Image or Metric Strip */}
        <div className="relative z-10 my-auto py-1">
          {hasCover ? (
            <div
              className={`h-24 rounded-xl border overflow-hidden relative ${
                isLight ? 'border-zinc-200 bg-zinc-100' : 'border-white/15 bg-black/40'
              }`}
            >
              <img
                src={project.coverImage}
                alt={project.title}
                onError={() => setCoverFailed(true)}
                className="w-full h-full object-cover"
              />
              {project.metric && (
                <span
                  className={`absolute bottom-2 left-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold uppercase tracking-wider border backdrop-blur-md ${
                    isLight
                      ? 'bg-white/90 border-zinc-300 text-zinc-950'
                      : 'bg-black/70 border-white/20 text-white'
                  }`}
                >
                  {project.metric}
                </span>
              )}
            </div>
          ) : (
            <div
              className={`h-12 rounded-xl border flex items-center justify-between px-3.5 ${
                isLight ? 'bg-zinc-50 border-zinc-200' : 'border-white/10'
              }`}
              style={{
                background: isLight
                  ? `linear-gradient(90deg, ${project.accent}18 0%, rgba(0,0,0,0.03) 100%)`
                  : `linear-gradient(90deg, ${project.accent}18 0%, rgba(255,255,255,0.02) 100%)`,
              }}
            >
              <div className="flex items-center gap-2">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: project.accent || themeConfig?.accent }}
                />
                <span
                  className={`font-sans text-[11px] uppercase tracking-widest font-bold ${
                    isLight ? 'text-zinc-950' : 'text-zinc-300'
                  }`}
                >
                  {project.metric || '2D Showcase Mode'}
                </span>
              </div>
              <span className="font-mono text-[10px] text-zinc-500">DEV-OS</span>
            </div>
          )}
        </div>

        {/* Tech Pills & CTA */}
        <div
          className={`relative z-10 border-t pt-3.5 ${
            isLight ? 'border-zinc-200' : 'border-white/15'
          }`}
        >
          <div className="flex flex-wrap gap-1.5 mb-3.5">
            {techList.slice(0, 4).map((tech) => (
              <span
                key={tech}
                className={`px-2.5 py-0.5 rounded-md text-[11px] font-mono font-bold border ${
                  isLight
                    ? 'text-zinc-950 bg-zinc-100 border-zinc-300'
                    : 'text-zinc-300 bg-white/5 border-white/10'
                }`}
              >
                {tech}
              </span>
            ))}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(index);
              onInspect(project);
            }}
            className={`w-full py-2.5 px-4 rounded-xl font-sans text-xs font-bold tracking-wider uppercase transition-all flex items-center justify-between cursor-pointer ${
              isLight
                ? 'bg-zinc-950 hover:bg-black text-white shadow-md'
                : 'bg-white/10 hover:bg-white/20 text-white border border-white/20'
            }`}
          >
            <span>Explore Case Study</span>
            <ArrowUpRight size={14} />
          </button>
        </div>
      </div>
    </article>
  );
}

export default function FallbackGallery2D({
  projects = [],
  activeIndex = 0,
  setActiveIndex,
  onInspectProject,
  themeConfig,
  mode = 'dark',
}) {
  const isLight = mode === 'light';
  const cardRefs = useRef([]);

  useEffect(() => {
    const activeCard = cardRefs.current[activeIndex];
    if (activeCard) {
      activeCard.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [activeIndex]);

  if (!projects.length) return null;

  return (
    <div className="w-full h-full flex items-center justify-center pt-20 pb-24 px-4 sm:px-10">
      <div className="w-full flex items-center gap-6 overflow-x-auto snap-x snap-mandatory py-6 px-[max(1rem,calc(50%-185px))] scrollbar-none">
        {projects.map((project, index) => (
          <FallbackCard2D
            key={project.id || index}
            cardRef={(el) => {
              cardRefs.current[index] = el;
            }}
            project={project}
            index={index}
            totalProjects={projects.length}
            isActive={index === activeIndex}
            isLight={isLight}
            themeConfig={themeConfig}
            onSelect={setActiveIndex}
            onInspect={onInspectProject}
          />
        ))}
      </div>
    </div>
  );
}
