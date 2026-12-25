import { Sparkles } from 'lucide-react';
import { STARTER_TEMPLATES, getActiveTheme } from '../../data/portfolio';

export default function TemplatesTab({
  setPortfolioData,
  onResetIndex,
  isLight,
  showToast,
}) {
  const handleApplyTemplate = (template) => {
    setPortfolioData({
      ...template.data,
      theme: getActiveTheme(template.theme || template.data.theme || 'wine').id,
      mode: template.mode || template.data.mode || 'dark',
    });
    onResetIndex?.();
    showToast(`Applied template: ${template.title}`);
  };

  return (
    <div className="space-y-4">
      <div>
        <h4
          className={`font-serif text-lg font-normal ${
            isLight ? 'text-zinc-950 font-medium' : 'text-white'
          }`}
        >
          1-Click Portfolio Starter Templates
        </h4>
        <p
          className={`font-sans text-xs mt-0.5 ${
            isLight ? 'text-zinc-600' : 'text-zinc-400'
          }`}
        >
          Choose an archetype to jumpstart your portfolio with curated projects,
          theme lighting, and skills.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {STARTER_TEMPLATES.map((tmpl) => (
          <div
            key={tmpl.id}
            className={`p-5 rounded-2xl border flex flex-col justify-between transition-all ${
              isLight
                ? 'bg-black/[0.02] border-black/10 hover:border-black/30'
                : 'bg-white/[0.02] border-white/10 hover:border-white/30'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase border font-semibold">
                  {tmpl.badge}
                </span>
                <span className="text-xs font-mono text-zinc-500">
                  {tmpl.data.projects?.length} Projects
                </span>
              </div>
              <h5
                className={`font-serif text-lg font-normal mt-2 ${
                  isLight ? 'text-zinc-950 font-medium' : 'text-white'
                }`}
              >
                {tmpl.title}
              </h5>
              <p className="font-sans text-xs text-zinc-500 mt-1">
                {tmpl.subtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={() => handleApplyTemplate(tmpl)}
              className={`mt-5 py-2.5 px-4 rounded-xl font-sans text-xs uppercase tracking-wider font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                isLight
                  ? 'bg-zinc-900 text-white hover:bg-black'
                  : 'bg-white/10 hover:bg-white text-white hover:text-black border border-white/20'
              }`}
            >
              <Sparkles size={13} />
              <span>Load This Archetype</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
