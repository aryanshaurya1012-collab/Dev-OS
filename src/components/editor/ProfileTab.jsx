import { Upload, X, Plus, Trash2 } from 'lucide-react';
import { compressImageFile } from '../../utils/imageUpload';

const AVAILABILITY_OPTIONS = [
  { status: 'Online', label: 'Available', tone: 'emerald', title: 'Open to Work' },
  {
    status: 'Freelance',
    label: 'Select Projects',
    tone: 'amber',
    title: 'Select Freelance',
  },
  {
    status: 'Booked',
    label: 'Unavailable',
    tone: 'zinc',
    title: 'Booked / Unavailable',
  },
];

export default function ProfileTab({
  portfolioData,
  setPortfolioData,
  isLight,
  inputCls,
  labelCls,
  showToast,
}) {
  const handleProfileChange = (field, value) => {
    setPortfolioData((prev) => ({ ...prev, [field]: value }));
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, {
        maxWidth: 400,
        quality: 0.8,
      });
      handleProfileChange('avatar', dataUrl);
      showToast('Uploaded compressed portrait');
    } catch (err) {
      showToast(err?.message || 'Failed to upload image');
    }
  };

  const handleAddExperience = () => {
    const nextItem = {
      id: `exp-${Date.now()}`,
      role: 'New Role',
      company: 'Studio / Organization',
      period: '2026 — Present',
      summary: '',
    };
    setPortfolioData((prev) => ({
      ...prev,
      experience: [nextItem, ...(prev.experience || [])],
    }));
  };

  const handleUpdateExperience = (id, field, value) => {
    setPortfolioData((prev) => ({
      ...prev,
      experience: (prev.experience || []).map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    }));
  };

  const handleRemoveExperience = (id) => {
    setPortfolioData((prev) => ({
      ...prev,
      experience: (prev.experience || []).filter((item) => item.id !== id),
    }));
  };

  const currentStatus = portfolioData.availability?.status || 'Online';
  const experienceList = Array.isArray(portfolioData.experience)
    ? portfolioData.experience
    : [];

  return (
    <div className="space-y-6">
      {/* Core Identity */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div>
          <label className={labelCls}>Full Name / Display</label>
          <input
            type="text"
            value={portfolioData.name || ''}
            onChange={(e) => handleProfileChange('name', e.target.value)}
            placeholder="e.g. ALEXANDER VANE"
            className={inputCls}
          />
        </div>

        <div>
          <label className={labelCls}>Professional Title</label>
          <input
            type="text"
            value={portfolioData.role || ''}
            onChange={(e) => handleProfileChange('role', e.target.value)}
            placeholder="e.g. Creative Developer & Systems Architect"
            className={inputCls}
          />
        </div>

        <div>
          <label className={labelCls}>Location</label>
          <input
            type="text"
            value={portfolioData.location || ''}
            onChange={(e) => handleProfileChange('location', e.target.value)}
            placeholder="e.g. San Francisco, CA"
            className={inputCls}
          />
        </div>
      </div>

      {/* Avatar & Resume */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className={labelCls}>Portrait / Avatar URL or Upload</label>
          <div className="flex items-center gap-2">
            {portfolioData.avatar && (
              <img
                src={portfolioData.avatar}
                alt="Avatar preview"
                className="w-9 h-9 rounded-full object-cover border border-current/20 shrink-0"
              />
            )}
            <input
              type="text"
              value={portfolioData.avatar || ''}
              onChange={(e) => handleProfileChange('avatar', e.target.value)}
              placeholder="https://... or upload local image"
              className={inputCls}
            />
            <label
              className={`px-3 py-2 rounded-xl border text-xs font-sans font-semibold cursor-pointer shrink-0 flex items-center gap-1.5 transition-colors ${
                isLight
                  ? 'bg-white border-zinc-300 text-zinc-800 hover:border-zinc-900'
                  : 'bg-white/5 border-white/15 text-zinc-200 hover:border-white'
              }`}
              title="Upload & compress image"
            >
              <Upload size={13} />
              <span>Upload</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="hidden"
              />
            </label>
            {portfolioData.avatar && (
              <button
                type="button"
                onClick={() => handleProfileChange('avatar', '')}
                className="p-2 rounded-xl border border-current/15 text-zinc-500 hover:text-rose-500 cursor-pointer shrink-0"
                title="Clear Avatar"
              >
                <X size={13} />
              </button>
            )}
          </div>
        </div>

        <div>
          <label className={labelCls}>Resume / CV URL (Optional)</label>
          <input
            type="url"
            value={portfolioData.resumeUrl || ''}
            onChange={(e) => handleProfileChange('resumeUrl', e.target.value)}
            placeholder="https://..."
            className={inputCls}
          />
        </div>
      </div>

      {/* Availability Status */}
      <div>
        <label className={labelCls}>Availability Status</label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {AVAILABILITY_OPTIONS.map((opt) => {
            const active = currentStatus === opt.status;
            const dotCls =
              opt.tone === 'emerald'
                ? 'bg-emerald-500'
                : opt.tone === 'amber'
                ? 'bg-amber-500'
                : 'bg-zinc-500';
            return (
              <button
                key={opt.status}
                type="button"
                onClick={() =>
                  handleProfileChange('availability', {
                    status: opt.status,
                    label: opt.label,
                    tone: opt.tone,
                  })
                }
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                  active
                    ? isLight
                      ? 'bg-zinc-900 text-white border-zinc-900 shadow-sm'
                      : 'bg-white/15 text-white border-white shadow-md'
                    : isLight
                    ? 'bg-zinc-50 border-zinc-200 text-zinc-700 hover:border-zinc-400'
                    : 'bg-white/[0.03] border-white/10 text-zinc-400 hover:border-white/30'
                }`}
              >
                <span className={`w-2 h-2 rounded-full shrink-0 ${dotCls}`} />
                <div>
                  <span className="text-xs font-semibold block">{opt.title}</span>
                  <span className="text-[10px] font-mono opacity-75">
                    {opt.status} · {opt.label}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bio */}
      <div>
        <label className={labelCls}>Bio / Philosophy Manifesto</label>
        <textarea
          rows={3}
          value={portfolioData.bio || ''}
          onChange={(e) => handleProfileChange('bio', e.target.value)}
          placeholder="Outline your design philosophy, engineering architecture, and digital presence..."
          className={`${inputCls} resize-none`}
        />
      </div>

      {/* Experience Timeline Manager */}
      <div
        className={`pt-5 border-t space-y-4 ${
          isLight ? 'border-black/10' : 'border-white/10'
        }`}
      >
        <div className="flex items-center justify-between">
          <div>
            <label className={`${labelCls} mb-0`}>
              Experience Timeline ({experienceList.length})
            </label>
            <p className="text-[11px] text-zinc-500">
              Displayed inside the Architect Profile drawer.
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddExperience}
            className={`px-3.5 py-1.5 rounded-full font-sans text-xs uppercase tracking-wider font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
              isLight
                ? 'bg-zinc-900 text-white hover:bg-black'
                : 'bg-white text-black hover:bg-zinc-200'
            }`}
          >
            <Plus size={13} />
            <span>Add Role</span>
          </button>
        </div>

        <div className="space-y-3">
          {experienceList.map((item) => (
            <div
              key={item.id}
              className={`p-4 rounded-2xl border space-y-3 ${
                isLight
                  ? 'bg-black/[0.02] border-black/10'
                  : 'bg-white/[0.03] border-white/10'
              }`}
            >
              <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_160px_auto] gap-3 items-end">
                <div>
                  <label className={labelCls}>Role</label>
                  <input
                    type="text"
                    value={item.role || ''}
                    onChange={(e) =>
                      handleUpdateExperience(item.id, 'role', e.target.value)
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Company / Studio</label>
                  <input
                    type="text"
                    value={item.company || ''}
                    onChange={(e) =>
                      handleUpdateExperience(item.id, 'company', e.target.value)
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Period</label>
                  <input
                    type="text"
                    value={item.period || ''}
                    onChange={(e) =>
                      handleUpdateExperience(item.id, 'period', e.target.value)
                    }
                    placeholder="2024 — Present"
                    className={inputCls}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveExperience(item.id)}
                  className="p-2 rounded-xl hover:bg-rose-500/10 text-zinc-500 hover:text-rose-500 transition-colors cursor-pointer"
                  title="Remove Experience Entry"
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <div>
                <label className={labelCls}>Summary</label>
                <input
                  type="text"
                  value={item.summary || ''}
                  onChange={(e) =>
                    handleUpdateExperience(item.id, 'summary', e.target.value)
                  }
                  placeholder="Key focus, architecture, or outcome..."
                  className={inputCls}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
