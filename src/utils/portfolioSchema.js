import { defaultPortfolioData, getActiveTheme } from '../data/portfolio';

export const STORAGE_KEY = 'devos_showcase_v4';

const DATA_IMAGE_RE =
  /^data:image\/(png|jpe?g|webp|gif|avif);base64,[a-z0-9+/=]+$/i;

const AVAILABILITY_STATUSES = ['Online', 'Freelance', 'Booked'];
const AVAILABILITY_TONES = ['emerald', 'amber', 'zinc'];

export function sanitizeUrl(
  url,
  { allowMailto = false, allowDataImage = false } = {}
) {
  if (typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';

  if (allowDataImage && DATA_IMAGE_RE.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    const protocol = parsed.protocol.toLowerCase();
    if (protocol === 'https:' || protocol === 'http:') {
      return trimmed;
    }
    if (allowMailto && protocol === 'mailto:') {
      return trimmed;
    }
    return '';
  } catch {
    return '';
  }
}

function normalizeTech(tech) {
  if (Array.isArray(tech)) {
    const cleaned = tech
      .filter((t) => typeof t === 'string')
      .map((t) => t.trim())
      .filter(Boolean);
    return cleaned.length > 0 ? cleaned : ['React', 'WebGL'];
  }
  if (typeof tech === 'string') {
    const cleaned = tech
      .split(/[,/·]/)
      .map((t) => t.trim())
      .filter(Boolean);
    return cleaned.length > 0 ? cleaned : ['React', 'WebGL'];
  }
  return ['React', 'WebGL'];
}

function normalizeHighlights(highlights) {
  if (!Array.isArray(highlights)) return [];
  return highlights
    .filter((h) => typeof h === 'string')
    .map((h) => h.trim())
    .filter(Boolean);
}

function normalizeAvailability(rawAvailability, fallbackAvailability) {
  const fbAvail = fallbackAvailability || {
    status: 'Online',
    label: 'Available',
    tone: 'emerald',
  };
  if (!rawAvailability || typeof rawAvailability !== 'object') {
    return { ...fbAvail };
  }

  const status = AVAILABILITY_STATUSES.includes(rawAvailability.status)
    ? rawAvailability.status
    : fbAvail.status;

  const tone = AVAILABILITY_TONES.includes(rawAvailability.tone)
    ? rawAvailability.tone
    : status === 'Online'
    ? 'emerald'
    : status === 'Freelance'
    ? 'amber'
    : 'zinc';

  const label =
    typeof rawAvailability.label === 'string' && rawAvailability.label.trim()
      ? rawAvailability.label.trim()
      : fbAvail.label;

  return { status, label, tone };
}

function normalizeExperience(rawExperience, fallbackExperience) {
  if (!Array.isArray(rawExperience)) {
    return Array.isArray(fallbackExperience) ? [...fallbackExperience] : [];
  }

  const seenIds = new Set();
  return rawExperience
    .filter((item) => item && typeof item === 'object')
    .map((item, idx) => {
      const baseId =
        typeof item.id === 'string' && item.id.trim()
          ? item.id.trim()
          : `exp-${idx + 1}`;
      let uniqueId = baseId;
      let suffix = 2;
      while (seenIds.has(uniqueId)) {
        uniqueId = `${baseId}-${suffix++}`;
      }
      seenIds.add(uniqueId);

      return {
        id: uniqueId,
        role: typeof item.role === 'string' ? item.role.trim() : '',
        company: typeof item.company === 'string' ? item.company.trim() : '',
        period: typeof item.period === 'string' ? item.period.trim() : '',
        summary: typeof item.summary === 'string' ? item.summary.trim() : '',
      };
    });
}

export function sanitizePortfolioData(raw, fallback = defaultPortfolioData) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const fb = fallback || defaultPortfolioData;

  const mode =
    src.mode === 'light' || src.mode === 'dark'
      ? src.mode
      : fb.mode === 'light'
      ? 'light'
      : 'dark';
  const theme = getActiveTheme(src.theme || fb.theme, mode).id;

  const rawSocials =
    src.socials && typeof src.socials === 'object' ? src.socials : {};
  const fbSocials = fb.socials || {};

  const socials = {
    github: sanitizeUrl(rawSocials.github ?? fbSocials.github ?? ''),
    linkedin: sanitizeUrl(rawSocials.linkedin ?? fbSocials.linkedin ?? ''),
    twitter: sanitizeUrl(rawSocials.twitter ?? fbSocials.twitter ?? ''),
    email:
      typeof rawSocials.email === 'string'
        ? rawSocials.email.trim()
        : fbSocials.email || '',
    contactEndpoint: sanitizeUrl(
      rawSocials.contactEndpoint ?? fbSocials.contactEndpoint ?? ''
    ),
  };

  let skills = Array.isArray(src.skills)
    ? [
        ...new Set(
          src.skills
            .filter((s) => typeof s === 'string')
            .map((s) => s.trim())
            .filter(Boolean)
        ),
      ]
    : [];
  if (skills.length === 0) {
    skills = Array.isArray(fb.skills) ? [...fb.skills] : [];
  }

  const seenIds = new Set();
  const rawProjects = Array.isArray(src.projects) ? src.projects : [];
  const normalizedProjects = rawProjects
    .filter((p) => p && typeof p === 'object')
    .map((p, idx) => {
      const baseId =
        typeof p.id === 'string' && p.id.trim() ? p.id.trim() : `proj-${idx + 1}`;
      let uniqueId = baseId;
      let suffix = 2;
      while (seenIds.has(uniqueId)) {
        uniqueId = `${baseId}-${suffix++}`;
      }
      seenIds.add(uniqueId);

      const accent =
        typeof p.accent === 'string' && /^#[0-9a-f]{3,8}$/i.test(p.accent.trim())
          ? p.accent.trim()
          : '#a78bfa';

      return {
        id: uniqueId,
        title:
          typeof p.title === 'string' && p.title.trim()
            ? p.title.trim()
            : `Project ${idx + 1}`,
        category:
          typeof p.category === 'string' && p.category.trim()
            ? p.category.trim()
            : 'CASE STUDY',
        year:
          typeof p.year === 'string' && p.year.trim() ? p.year.trim() : '2026',
        accent,
        gradient:
          typeof p.gradient === 'string' && p.gradient.trim()
            ? p.gradient.trim()
            : 'from-violet-500/30 via-indigo-950/40 to-zinc-950',
        description:
          typeof p.description === 'string' ? p.description.trim() : '',
        metric: typeof p.metric === 'string' ? p.metric.trim() : '',
        coverImage: sanitizeUrl(p.coverImage || '', { allowDataImage: true }),
        tech: normalizeTech(p.tech),
        highlights: normalizeHighlights(p.highlights),
        liveUrl: sanitizeUrl(p.liveUrl || ''),
        sourceUrl: sanitizeUrl(p.sourceUrl || ''),
      };
    });

  const projects =
    normalizedProjects.length > 0
      ? normalizedProjects
      : Array.isArray(fb.projects)
      ? fb.projects
      : [];

  return {
    name:
      typeof src.name === 'string' && src.name.trim()
        ? src.name.trim()
        : fb.name,
    role:
      typeof src.role === 'string' && src.role.trim()
        ? src.role.trim()
        : fb.role,
    location:
      typeof src.location === 'string'
        ? src.location.trim()
        : fb.location || '',
    bio:
      typeof src.bio === 'string' && src.bio.trim() ? src.bio.trim() : fb.bio,
    avatar: sanitizeUrl(src.avatar ?? fb.avatar ?? '', { allowDataImage: true }),
    resumeUrl: sanitizeUrl(src.resumeUrl ?? fb.resumeUrl ?? ''),
    availability: normalizeAvailability(src.availability, fb.availability),
    experience: normalizeExperience(src.experience, fb.experience),
    theme,
    mode,
    socials,
    skills,
    projects,
  };
}

export function parseHashState() {
  try {
    const raw = window.location.hash.replace(/^#/, '');
    if (!raw) return {};
    const params = new URLSearchParams(raw);
    return {
      project: params.get('project'),
      theme: params.get('theme'),
      mode: params.get('mode'),
    };
  } catch {
    return {};
  }
}
