export default function ProfileTab({
  portfolioData,
  setPortfolioData,
  inputCls,
  labelCls,
}) {
  const handleProfileChange = (field, value) => {
    setPortfolioData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-6">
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
    </div>
  );
}
