import { useState } from 'react';
import { Copy, Check, Download, Upload, FileText } from 'lucide-react';
import { sanitizePortfolioData } from '../../utils/portfolioSchema';

export default function ExportTab({
  portfolioData,
  setPortfolioData,
  isLight,
  inputCls,
  labelCls,
  showToast,
}) {
  const [copied, setCopied] = useState(false);
  const [importJsonText, setImportJsonText] = useState('');
  const [importError, setImportError] = useState(null);

  const handleCopyJSON = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(portfolioData, null, 2));
      setCopied(true);
      showToast('Copied full JSON bundle to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Failed to copy');
    }
  };

  const handleDownloadJSON = () => {
    const blob = new Blob([JSON.stringify(portfolioData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(portfolioData.name || 'devos')
      .toLowerCase()
      .replace(/\s+/g, '-')}-portfolio.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded portfolio.json');
  };

  const handleDownloadPortfolioModule = () => {
    const moduleSource = `export const defaultPortfolioData = ${JSON.stringify(
      portfolioData,
      null,
      2
    )};\n`;
    const blob = new Blob([moduleSource], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'portfolio-config.js';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded portfolio-config.js');
  };

  const handleImportJSON = () => {
    try {
      setImportError(null);
      const parsed = JSON.parse(importJsonText);
      if (!parsed || typeof parsed !== 'object' || !parsed.name || !Array.isArray(parsed.projects)) {
        throw new Error('Invalid schema: Missing required "name" or "projects" array.');
      }
      setPortfolioData(sanitizePortfolioData(parsed));
      setImportJsonText('');
      showToast('Successfully imported portfolio!');
    } catch (err) {
      setImportError(err.message || 'Malformed JSON format. Please verify syntax.');
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        setImportError(null);
        const parsed = JSON.parse(event.target?.result);
        if (!parsed || typeof parsed !== 'object' || !parsed.name || !Array.isArray(parsed.projects)) {
          throw new Error('Invalid schema: Missing required "name" or "projects" array.');
        }
        setPortfolioData(sanitizePortfolioData(parsed));
        showToast(`Loaded ${file.name} successfully!`);
      } catch (err) {
        setImportError(`File parse error: ${err.message}`);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      {/* Export Options */}
      <div>
        <label className={labelCls}>Export Portfolio Configuration</label>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleCopyJSON}
            className={`px-5 py-2.5 rounded-xl border font-sans text-xs uppercase tracking-wider font-semibold transition-all flex items-center gap-2 cursor-pointer ${
              isLight
                ? 'bg-black/5 hover:bg-black/10 border-black/15 text-zinc-900'
                : 'bg-white/5 hover:bg-white/10 border-white/15 text-white'
            }`}
          >
            {copied ? (
              <>
                <Check size={14} className="text-emerald-500 font-bold" />
                <span className="text-emerald-500">Copied Bundle</span>
              </>
            ) : (
              <>
                <Copy size={14} />
                <span>Copy JSON Bundle</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadJSON}
            className={`px-5 py-2.5 rounded-xl border font-sans text-xs uppercase tracking-wider font-semibold transition-all flex items-center gap-2 cursor-pointer ${
              isLight
                ? 'bg-black/5 hover:bg-black/10 border-black/15 text-zinc-900'
                : 'bg-white/5 hover:bg-white/10 border-white/15 text-white'
            }`}
          >
            <Download size={14} />
            <span>Download .json File</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPortfolioModule}
            className={`px-5 py-2.5 rounded-xl border font-sans text-xs uppercase tracking-wider font-semibold transition-all flex items-center gap-2 cursor-pointer ${
              isLight
                ? 'bg-black/5 hover:bg-black/10 border-black/15 text-zinc-900'
                : 'bg-white/5 hover:bg-white/10 border-white/15 text-white'
            }`}
          >
            <FileText size={14} />
            <span>Export portfolio-config.js</span>
          </button>
        </div>
      </div>

      {/* Import Options */}
      <div>
        <label className={labelCls}>Import Custom JSON Bundle</label>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <label
              className={`px-4 py-2 rounded-xl border font-sans text-xs uppercase tracking-wider font-semibold cursor-pointer transition-colors flex items-center gap-2 ${
                isLight
                  ? 'bg-white border-black/15 text-zinc-800 hover:border-black'
                  : 'bg-white/5 border-white/15 text-zinc-300 hover:border-white'
              }`}
            >
              <Upload size={14} />
              <span>Upload .json File</span>
              <input
                type="file"
                accept=".json,application/json"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
            <span className="text-xs text-zinc-500">or paste JSON below</span>
          </div>

          <textarea
            rows={4}
            value={importJsonText}
            onChange={(e) => {
              setImportJsonText(e.target.value);
              setImportError(null);
            }}
            placeholder='Paste your exported {"name": "...", "projects": [...]} JSON bundle here...'
            className={`${inputCls} font-mono resize-none`}
          />

          {importError && (
            <p className="text-xs font-mono text-rose-500">{importError}</p>
          )}

          <button
            type="button"
            onClick={handleImportJSON}
            disabled={!importJsonText.trim()}
            className={`px-5 py-2 rounded-xl font-sans text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
              isLight
                ? 'bg-zinc-900 text-white hover:bg-black'
                : 'bg-white text-black hover:bg-zinc-200'
            }`}
          >
            Apply Imported Config
          </button>
        </div>
      </div>
    </div>
  );
}
