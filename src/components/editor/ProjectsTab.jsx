import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  ArrowUp,
  ArrowDown,
  Eye,
  Edit3,
  Copy,
  Trash2,
  Upload,
} from 'lucide-react';
import { compressImageFile } from '../../utils/imageUpload';

const PRESET_ACCENTS = [
  { hex: '#a78bfa', name: 'Violet' },
  { hex: '#f472b6', name: 'Rose' },
  { hex: '#38bdf8', name: 'Sky' },
  { hex: '#34d399', name: 'Emerald' },
  { hex: '#fbbf24', name: 'Amber' },
  { hex: '#f97316', name: 'Orange' },
];

const DEFAULT_NEW_PROJECT = {
  title: '',
  category: 'WEB3 / CREATIVE',
  year: '2026',
  accent: '#a78bfa',
  gradient: 'from-violet-500/30 via-indigo-950/40 to-zinc-950',
  description: '',
  metric: '',
  coverImage: '',
  tech: 'React, Three.js, WebGL',
  highlights: [
    'Real-time physical rendering pipeline.',
    'Sub-second state synchronization.',
    'High-contrast accessible architecture.',
  ],
  liveUrl: 'https://github.com',
  sourceUrl: 'https://github.com',
};

export default function ProjectsTab({
  portfolioData,
  setPortfolioData,
  onFocusProject,
  isLight,
  inputCls,
  labelCls,
  showToast,
}) {
  const [editingProjectId, setEditingProjectId] = useState(null);
  const [showAddProject, setShowAddProject] = useState(false);
  const [newProject, setNewProject] = useState(DEFAULT_NEW_PROJECT);

  const handleMoveProject = (index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= portfolioData.projects.length) return;
    setPortfolioData((prev) => {
      const copy = [...prev.projects];
      const temp = copy[index];
      copy[index] = copy[targetIdx];
      copy[targetIdx] = temp;
      return { ...prev, projects: copy };
    });
  };

  const handleRemoveProject = (index) => {
    if (portfolioData.projects.length <= 1) {
      showToast('At least 1 project is required');
      return;
    }
    const removedTitle = portfolioData.projects[index]?.title;
    setPortfolioData((prev) => ({
      ...prev,
      projects: prev.projects.filter((_, i) => i !== index),
    }));
    showToast(`Removed "${removedTitle}"`);
  };

  const handleDuplicateProject = (index) => {
    const orig = portfolioData.projects[index];
    const clone = {
      ...orig,
      id: `proj-${Date.now()}`,
      title: `${orig.title} (Copy)`,
    };
    setPortfolioData((prev) => {
      const copy = [...prev.projects];
      copy.splice(index + 1, 0, clone);
      return { ...prev, projects: copy };
    });
    showToast(`Duplicated "${orig.title}"`);
  };

  const handleUpdateProjectField = (id, field, value) => {
    setPortfolioData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== id) return p;
        if (field === 'tech' && typeof value === 'string') {
          return {
            ...p,
            tech: value.split(/[,/·]/).map((t) => t.trim()).filter(Boolean),
          };
        }
        return { ...p, [field]: value };
      }),
    }));
  };

  const handleUpdateProjectHighlight = (id, highlightIdx, text) => {
    setPortfolioData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== id) return p;
        const currentHighlights = [...(p.highlights || ['', '', ''])];
        currentHighlights[highlightIdx] = text;
        return { ...p, highlights: currentHighlights };
      }),
    }));
  };

  const handleAddProject = () => {
    if (!newProject.title.trim()) return;
    const techArray = newProject.tech
      ? String(newProject.tech).split(/[,/·]/).map((t) => t.trim()).filter(Boolean)
      : ['React', 'WebGL'];

    const project = {
      id: `proj-${Date.now()}`,
      title: newProject.title.trim(),
      category: newProject.category.trim() || 'PROJECT',
      year: newProject.year.trim() || '2026',
      accent: newProject.accent || '#a78bfa',
      gradient:
        newProject.gradient ||
        'from-violet-500/30 via-indigo-950/40 to-zinc-950',
      description:
        newProject.description.trim() ||
        'Interactive architecture and high-performance design engineering.',
      metric: newProject.metric.trim(),
      coverImage: newProject.coverImage.trim(),
      tech: techArray,
      highlights: newProject.highlights.filter((h) => h.trim().length > 0),
      liveUrl: newProject.liveUrl.trim(),
      sourceUrl: newProject.sourceUrl.trim(),
    };

    setPortfolioData((prev) => ({
      ...prev,
      projects: [...(prev.projects || []), project],
    }));

    setNewProject(DEFAULT_NEW_PROJECT);
    setShowAddProject(false);
    showToast(`Mounted "${project.title}" to 3D matrix`);
  };

  const handleCoverUpload = async (e, projectId = null) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, {
        maxWidth: 800,
        quality: 0.78,
      });
      if (projectId) {
        handleUpdateProjectField(projectId, 'coverImage', dataUrl);
      } else {
        setNewProject((p) => ({ ...p, coverImage: dataUrl }));
      }
      showToast('Uploaded compressed cover image');
    } catch (err) {
      showToast(err?.message || 'Failed to upload image');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h4
            className={`font-serif text-lg font-normal ${
              isLight ? 'text-zinc-950 font-medium' : 'text-white'
            }`}
          >
            3D Monolith Works ({portfolioData.projects?.length || 0})
          </h4>
          <p
            className={`font-sans text-xs mt-0.5 ${
              isLight ? 'text-zinc-600' : 'text-zinc-400'
            }`}
          >
            Reorder cards, edit details inline, or add brand-new monoliths.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddProject((prev) => !prev)}
          className={`px-4 py-2 rounded-full font-sans text-xs uppercase tracking-wider font-semibold transition-all flex items-center gap-1.5 cursor-pointer shadow-md ${
            isLight
              ? 'bg-zinc-900 text-white hover:bg-black'
              : 'bg-white text-black hover:bg-zinc-200'
          }`}
        >
          <Plus size={14} />
          <span>{showAddProject ? 'Close Form' : '+ Add Project'}</span>
        </button>
      </div>

      {/* Add New Project Form */}
      <AnimatePresence>
        {showAddProject && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div
              className={`p-5 rounded-2xl border space-y-4 shadow-xl ${
                isLight
                  ? 'bg-black/[0.02] border-black/15'
                  : 'bg-[#150f1e] border-white/20'
              }`}
            >
              <div className="flex items-center justify-between border-b pb-3 border-current/10">
                <span className="font-mono text-xs uppercase font-bold text-amber-500">
                  Create New Monolith Card
                </span>
                <span className="text-[11px] text-zinc-500 font-mono">
                  Will mount at position {(portfolioData.projects?.length || 0) + 1}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className={labelCls}>Project Title</label>
                  <input
                    type="text"
                    value={newProject.title}
                    onChange={(e) =>
                      setNewProject((p) => ({ ...p, title: e.target.value }))
                    }
                    placeholder="e.g. Aether"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>Category Badge</label>
                  <input
                    type="text"
                    value={newProject.category}
                    onChange={(e) =>
                      setNewProject((p) => ({ ...p, category: e.target.value }))
                    }
                    placeholder="PROTOCOL INTERFACE"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>Year</label>
                  <input
                    type="text"
                    value={newProject.year}
                    onChange={(e) =>
                      setNewProject((p) => ({ ...p, year: e.target.value }))
                    }
                    placeholder="2026"
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Accent Color</label>
                  <div className="flex items-center gap-2">
                    {PRESET_ACCENTS.map((acc) => (
                      <button
                        key={acc.hex}
                        type="button"
                        onClick={() =>
                          setNewProject((p) => ({ ...p, accent: acc.hex }))
                        }
                        title={acc.name}
                        className={`w-6 h-6 rounded-full transition-transform cursor-pointer ${
                          newProject.accent === acc.hex
                            ? 'scale-125 ring-2 ring-white ring-offset-1'
                            : 'opacity-70 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: acc.hex }}
                      />
                    ))}
                    <input
                      type="color"
                      value={newProject.accent}
                      onChange={(e) =>
                        setNewProject((p) => ({ ...p, accent: e.target.value }))
                      }
                      className="w-7 h-7 rounded border border-current/20 bg-transparent cursor-pointer ml-2"
                    />
                  </div>
                </div>

                <div>
                  <label className={labelCls}>Tech Stack (comma-separated)</label>
                  <input
                    type="text"
                    value={newProject.tech}
                    onChange={(e) =>
                      setNewProject((p) => ({ ...p, tech: e.target.value }))
                    }
                    placeholder="React, Three.js, WebGL"
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>Executive Synopsis</label>
                <textarea
                  rows={2}
                  value={newProject.description}
                  onChange={(e) =>
                    setNewProject((p) => ({
                      ...p,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Comprehensive description of the design engineering and technology..."
                  className={`${inputCls} resize-none`}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Live URL</label>
                  <input
                    type="text"
                    value={newProject.liveUrl}
                    onChange={(e) =>
                      setNewProject((p) => ({ ...p, liveUrl: e.target.value }))
                    }
                    placeholder="https://github.com"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>Source Code URL</label>
                  <input
                    type="text"
                    value={newProject.sourceUrl}
                    onChange={(e) =>
                      setNewProject((p) => ({
                        ...p,
                        sourceUrl: e.target.value,
                      }))
                    }
                    placeholder="https://github.com"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>Highlight Metric (Optional)</label>
                  <input
                    type="text"
                    value={newProject.metric}
                    onChange={(e) =>
                      setNewProject((p) => ({ ...p, metric: e.target.value }))
                    }
                    placeholder="e.g. 60 FPS · 100k TPS"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>Cover Image URL (Optional)</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newProject.coverImage}
                      onChange={(e) =>
                        setNewProject((p) => ({ ...p, coverImage: e.target.value }))
                      }
                      placeholder="https://... or upload"
                      className={inputCls}
                    />
                    <label
                      className={`px-3 py-2 rounded-xl border text-xs font-sans font-semibold cursor-pointer shrink-0 flex items-center gap-1.5 transition-colors ${
                        isLight
                          ? 'bg-white border-zinc-300 text-zinc-800 hover:border-zinc-900'
                          : 'bg-white/5 border-white/15 text-zinc-200 hover:border-white'
                      }`}
                    >
                      <Upload size={13} />
                      <span>Upload Image</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleCoverUpload(e, null)}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={handleAddProject}
                  disabled={!newProject.title.trim()}
                  className={`px-6 py-2.5 rounded-full font-sans text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer shadow-md disabled:opacity-40 disabled:cursor-not-allowed ${
                    isLight
                      ? 'bg-zinc-900 text-white hover:bg-black'
                      : 'bg-white text-black hover:bg-zinc-200'
                  }`}
                >
                  Mount Card to 3D Matrix
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Existing Projects List with In-Place Edit */}
      <div className="space-y-3">
        {portfolioData.projects?.map((project, idx) => {
          const isExpanded = editingProjectId === project.id;
          return (
            <div
              key={project.id || idx}
              className={`rounded-2xl border transition-all overflow-hidden ${
                isLight
                  ? 'bg-black/[0.02] border-black/10 hover:border-black/25'
                  : 'bg-white/[0.03] border-white/10 hover:border-white/25'
              }`}
            >
              {/* Card Header Row */}
              <div className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  {/* Reorder Buttons */}
                  <div className="flex flex-col gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleMoveProject(idx, -1)}
                      disabled={idx === 0}
                      className="p-1 rounded hover:bg-current/10 disabled:opacity-20 cursor-pointer disabled:cursor-not-allowed"
                      title="Move Up in Carousel"
                    >
                      <ArrowUp size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveProject(idx, 1)}
                      disabled={idx === portfolioData.projects.length - 1}
                      className="p-1 rounded hover:bg-current/10 disabled:opacity-20 cursor-pointer disabled:cursor-not-allowed"
                      title="Move Down in Carousel"
                    >
                      <ArrowDown size={12} />
                    </button>
                  </div>

                  <div
                    className="w-3 h-3 rounded-full shrink-0 shadow-sm"
                    style={{ backgroundColor: project.accent || '#a78bfa' }}
                  />

                  <span className="font-mono text-xs font-semibold text-zinc-500 shrink-0">
                    0{idx + 1}
                  </span>

                  <div className="truncate">
                    <h5
                      className={`font-serif text-base truncate font-normal ${
                        isLight ? 'text-zinc-950 font-medium' : 'text-white'
                      }`}
                    >
                      {project.title}
                    </h5>
                    <p className="font-sans text-[11px] text-zinc-500 truncate">
                      {project.category} · {project.year}
                    </p>
                  </div>
                </div>

                {/* Actions: Focus in 3D, Edit toggle, Duplicate, Delete */}
                <div className="flex items-center gap-1.5 shrink-0">
                  {onFocusProject && (
                    <button
                      type="button"
                      onClick={() => onFocusProject(idx)}
                      className={`p-2 rounded-lg transition-colors cursor-pointer ${
                        isLight
                          ? 'hover:bg-black/10 text-zinc-600 hover:text-black'
                          : 'hover:bg-white/10 text-zinc-400 hover:text-white'
                      }`}
                      title="Focus Card on 3D Stage"
                    >
                      <Eye size={14} />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      setEditingProjectId((prev) =>
                        prev === project.id ? null : project.id
                      )
                    }
                    className={`px-3 py-1.5 rounded-lg border text-xs font-sans font-medium flex items-center gap-1.5 cursor-pointer transition-colors ${
                      isExpanded
                        ? isLight
                          ? 'bg-zinc-900 text-white border-zinc-900'
                          : 'bg-white text-black border-white'
                        : isLight
                        ? 'bg-white border-black/15 text-zinc-800 hover:bg-black/5'
                        : 'bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10'
                    }`}
                  >
                    <Edit3 size={12} />
                    <span>{isExpanded ? 'Done' : 'Edit'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDuplicateProject(idx)}
                    className="p-2 rounded-lg hover:bg-current/10 text-zinc-500 hover:text-current transition-colors cursor-pointer"
                    title="Duplicate Project"
                  >
                    <Copy size={14} />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRemoveProject(idx)}
                    disabled={portfolioData.projects.length <= 1}
                    className="p-2 rounded-lg hover:bg-rose-500/10 text-zinc-500 hover:text-rose-500 transition-colors cursor-pointer disabled:opacity-20 disabled:cursor-not-allowed"
                    title="Delete Project"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {/* In-Place Expanded Edit Accordion */}
              {isExpanded && (
                <div
                  className={`p-5 border-t space-y-4 ${
                    isLight
                      ? 'bg-white border-black/10'
                      : 'bg-black/40 border-white/10'
                  }`}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className={labelCls}>Title</label>
                      <input
                        type="text"
                        value={project.title}
                        onChange={(e) =>
                          handleUpdateProjectField(project.id, 'title', e.target.value)
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Category</label>
                      <input
                        type="text"
                        value={project.category}
                        onChange={(e) =>
                          handleUpdateProjectField(
                            project.id,
                            'category',
                            e.target.value
                          )
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Year</label>
                      <input
                        type="text"
                        value={project.year}
                        onChange={(e) =>
                          handleUpdateProjectField(project.id, 'year', e.target.value)
                        }
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Accent Color</label>
                      <div className="flex items-center gap-2">
                        {PRESET_ACCENTS.map((acc) => (
                          <button
                            key={acc.hex}
                            type="button"
                            onClick={() =>
                              handleUpdateProjectField(
                                project.id,
                                'accent',
                                acc.hex
                              )
                            }
                            className={`w-5 h-5 rounded-full transition-transform cursor-pointer ${
                              project.accent === acc.hex
                                ? 'scale-125 ring-2 ring-current ring-offset-1'
                                : 'opacity-70 hover:opacity-100'
                            }`}
                            style={{ backgroundColor: acc.hex }}
                          />
                        ))}
                        <input
                          type="color"
                          value={project.accent || '#a78bfa'}
                          onChange={(e) =>
                            handleUpdateProjectField(
                              project.id,
                              'accent',
                              e.target.value
                            )
                          }
                          className="w-6 h-6 rounded border border-current/20 bg-transparent cursor-pointer ml-1"
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelCls}>
                        Tech Stack (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={
                          Array.isArray(project.tech)
                            ? project.tech.join(', ')
                            : project.tech || ''
                        }
                        onChange={(e) =>
                          handleUpdateProjectField(project.id, 'tech', e.target.value)
                        }
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelCls}>Description</label>
                    <textarea
                      rows={2}
                      value={project.description}
                      onChange={(e) =>
                        handleUpdateProjectField(
                          project.id,
                          'description',
                          e.target.value
                        )
                      }
                      className={`${inputCls} resize-none`}
                    />
                  </div>

                  {/* Highlights */}
                  <div>
                    <label className={labelCls}>
                      Key Architectural Innovations (Shown in Case Study)
                    </label>
                    <div className="space-y-2">
                      {[0, 1, 2].map((hIdx) => (
                        <input
                          key={hIdx}
                          type="text"
                          value={project.highlights?.[hIdx] || ''}
                          onChange={(e) =>
                            handleUpdateProjectHighlight(
                              project.id,
                              hIdx,
                              e.target.value
                            )
                          }
                          placeholder={`Innovation highlight #${hIdx + 1}...`}
                          className={inputCls}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Live URL</label>
                      <input
                        type="text"
                        value={project.liveUrl || ''}
                        onChange={(e) =>
                          handleUpdateProjectField(
                            project.id,
                            'liveUrl',
                            e.target.value
                          )
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Source URL</label>
                      <input
                        type="text"
                        value={project.sourceUrl || ''}
                        onChange={(e) =>
                          handleUpdateProjectField(
                            project.id,
                            'sourceUrl',
                            e.target.value
                          )
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Highlight Metric (Optional)</label>
                      <input
                        type="text"
                        value={project.metric || ''}
                        onChange={(e) =>
                          handleUpdateProjectField(
                            project.id,
                            'metric',
                            e.target.value
                          )
                        }
                        placeholder="e.g. 60 FPS · WebGL2"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Cover Image URL (Optional)</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={project.coverImage || ''}
                          onChange={(e) =>
                            handleUpdateProjectField(
                              project.id,
                              'coverImage',
                              e.target.value
                            )
                          }
                          placeholder="https://... or upload"
                          className={inputCls}
                        />
                        <label
                          className={`px-3 py-2 rounded-xl border text-xs font-sans font-semibold cursor-pointer shrink-0 flex items-center gap-1.5 transition-colors ${
                            isLight
                              ? 'bg-white border-zinc-300 text-zinc-800 hover:border-zinc-900'
                              : 'bg-white/5 border-white/15 text-zinc-200 hover:border-white'
                          }`}
                        >
                          <Upload size={13} />
                          <span>Upload Image</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleCoverUpload(e, project.id)}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
