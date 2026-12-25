import { useState } from 'react';
import { X } from 'lucide-react';

const QUICK_SKILL_SUGGESTIONS = [
  'React 18',
  'Three.js',
  'WebGL',
  'GLSL Shaders',
  'TypeScript',
  'Next.js',
  'Tailwind CSS',
  'WebGPU',
  'Python',
  'Rust',
  'Docker',
  'Figma',
  'Framer Motion',
  'Web Audio API',
];

export default function SkillsTab({
  portfolioData,
  setPortfolioData,
  isLight,
  inputCls,
  labelCls,
  showToast,
}) {
  const [newSkillInput, setNewSkillInput] = useState('');

  const handleAddSkill = (skillName) => {
    const trimmed = (skillName || newSkillInput).trim();
    if (!trimmed) return;
    if (portfolioData.skills?.includes(trimmed)) {
      showToast(`"${trimmed}" is already added`);
      return;
    }
    setPortfolioData((prev) => ({
      ...prev,
      skills: [...(prev.skills || []), trimmed],
    }));
    setNewSkillInput('');
    showToast(`Added skill: ${trimmed}`);
  };

  const handleRemoveSkill = (skillToRemove) => {
    setPortfolioData((prev) => ({
      ...prev,
      skills: (prev.skills || []).filter((s) => s !== skillToRemove),
    }));
  };

  return (
    <div className="space-y-6">
      <div>
        <label className={labelCls}>Active Skills Arsenal</label>
        <div className="flex flex-wrap gap-2 p-4 rounded-2xl border bg-black/[0.02] border-current/10 min-h-[90px]">
          {(portfolioData.skills || []).map((skill) => (
            <span
              key={skill}
              className={`px-3 py-1.5 rounded-full text-xs font-mono font-medium border flex items-center gap-1.5 transition-colors ${
                isLight
                  ? 'bg-black/5 border-black/15 text-zinc-800'
                  : 'bg-white/10 border-white/15 text-zinc-200'
              }`}
            >
              <span>{skill}</span>
              <button
                type="button"
                onClick={() => handleRemoveSkill(skill)}
                className="text-zinc-500 hover:text-rose-500 cursor-pointer"
              >
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* Add Custom Skill */}
      <div className="flex gap-3">
        <input
          type="text"
          value={newSkillInput}
          onChange={(e) => setNewSkillInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAddSkill(newSkillInput);
            }
          }}
          placeholder="Type a skill (e.g. WebGPU, Rust, GraphQL) and press Enter..."
          className={inputCls}
        />
        <button
          type="button"
          onClick={() => handleAddSkill(newSkillInput)}
          className={`px-5 py-2 rounded-xl font-sans text-xs uppercase tracking-wider font-semibold shrink-0 cursor-pointer transition-all ${
            isLight
              ? 'bg-zinc-900 text-white hover:bg-black'
              : 'bg-white text-black hover:bg-zinc-200'
          }`}
        >
          + Add
        </button>
      </div>

      {/* Quick Suggestions */}
      <div>
        <label className={labelCls}>Quick Add Popular Skills</label>
        <div className="flex flex-wrap gap-2 pt-1">
          {QUICK_SKILL_SUGGESTIONS.map((sug) => {
            const isAdded = portfolioData.skills?.includes(sug);
            return (
              <button
                key={sug}
                type="button"
                disabled={isAdded}
                onClick={() => handleAddSkill(sug)}
                className={`px-3 py-1 rounded-full text-xs font-mono border transition-all cursor-pointer ${
                  isAdded
                    ? 'opacity-30 border-current/10 cursor-not-allowed'
                    : isLight
                    ? 'border-black/15 hover:border-black text-zinc-700 hover:text-black bg-white'
                    : 'border-white/15 hover:border-white text-zinc-300 hover:text-white bg-white/5'
                }`}
              >
                {isAdded ? `✓ ${sug}` : `+ ${sug}`}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
