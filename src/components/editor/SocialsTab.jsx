export default function SocialsTab({
  portfolioData,
  setPortfolioData,
  isLight,
  inputCls,
  labelCls,
}) {
  const handleSocialChange = (field, value) => {
    setPortfolioData((prev) => ({
      ...prev,
      socials: { ...(prev.socials || {}), [field]: value },
    }));
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className={labelCls}>GitHub Profile URL</label>
          <input
            type="text"
            value={portfolioData.socials?.github || ''}
            onChange={(e) => handleSocialChange('github', e.target.value)}
            placeholder="https://github.com/username"
            className={inputCls}
          />
        </div>

        <div>
          <label className={labelCls}>LinkedIn URL</label>
          <input
            type="text"
            value={portfolioData.socials?.linkedin || ''}
            onChange={(e) => handleSocialChange('linkedin', e.target.value)}
            placeholder="https://linkedin.com/in/username"
            className={inputCls}
          />
        </div>

        <div>
          <label className={labelCls}>X / Twitter URL</label>
          <input
            type="text"
            value={portfolioData.socials?.twitter || ''}
            onChange={(e) => handleSocialChange('twitter', e.target.value)}
            placeholder="https://x.com/username"
            className={inputCls}
          />
        </div>

        <div>
          <label className={labelCls}>Direct Email Address</label>
          <input
            type="email"
            value={portfolioData.socials?.email || ''}
            onChange={(e) => handleSocialChange('email', e.target.value)}
            placeholder="contact@example.com"
            className={inputCls}
          />
        </div>

        <div className="sm:col-span-2">
          <label className={labelCls}>Contact Form Endpoint (Optional)</label>
          <input
            type="url"
            value={portfolioData.socials?.contactEndpoint || ''}
            onChange={(e) =>
              handleSocialChange('contactEndpoint', e.target.value)
            }
            placeholder="https://formspree.io/f/your-id"
            className={inputCls}
          />
          <p
            className={`text-[11px] font-sans mt-1.5 ${
              isLight ? 'text-zinc-600' : 'text-zinc-400'
            }`}
          >
            Optional Formspree or webhook URL accepting JSON POST requests. If left blank, the Contact modal opens the visitor&apos;s mail app instead of submitting via HTTP.
          </p>
        </div>
      </div>
    </div>
  );
}
