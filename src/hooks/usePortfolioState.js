import { useState, useEffect, useRef, useCallback } from 'react';
import { defaultPortfolioData, getActiveTheme } from '../data/portfolio';
import {
  STORAGE_KEY,
  sanitizePortfolioData,
  parseHashState,
} from '../utils/portfolioSchema';
import { decodePortfolioShare } from '../utils/shareLink';

function hasShareHash() {
  return (
    typeof window !== 'undefined' && window.location.hash.includes('share=')
  );
}

export function usePortfolioState() {
  const initialHashRef = useRef(parseHashState());
  const initialShareRef = useRef(hasShareHash());

  const [isSharedView, setIsSharedView] = useState(initialShareRef.current);
  const [isVisitorMode, setIsVisitorMode] = useState(initialShareRef.current);
  const [viewMode, setViewMode] = useState('3d');

  const [portfolioData, setPortfolioData] = useState(() => {
    let base = defaultPortfolioData;
    try {
      // Purge legacy storage keys to guarantee no old user data persists
      localStorage.removeItem('devos_portfolio_v2');
      localStorage.removeItem('devos_portfolio_data');
      localStorage.removeItem('portfolio_maker_data');
      localStorage.removeItem('devos_showcase_v3');

      if (!initialShareRef.current) {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (
            parsed?.projects?.length &&
            !parsed?.name?.toLowerCase().includes('shaurya') &&
            !parsed?.name?.toLowerCase().includes('aryan')
          ) {
            base = sanitizePortfolioData(parsed, defaultPortfolioData);
          }
        }
      }
    } catch {
      base = defaultPortfolioData;
    }

    const hash = initialHashRef.current;
    const resolvedMode =
      hash.mode === 'light' || hash.mode === 'dark' ? hash.mode : base.mode;
    return {
      ...base,
      theme: getActiveTheme(hash.theme || base.theme, resolvedMode).id,
      mode: resolvedMode,
    };
  });

  const [activeIndex, setActiveIndex] = useState(() => {
    const targetProject = initialHashRef.current.project;
    if (!targetProject || !portfolioData.projects?.length) return 0;
    const idx = portfolioData.projects.findIndex(
      (p) =>
        p.id === targetProject ||
        p.title?.toLowerCase() === targetProject.toLowerCase()
    );
    return idx >= 0 ? idx : 0;
  });

  // Hydrate shared portfolio from #share= link without clobbering localStorage draft
  useEffect(() => {
    if (!initialShareRef.current) return;
    let cancelled = false;

    decodePortfolioShare(window.location.hash).then((decoded) => {
      if (cancelled) return;
      if (decoded && typeof decoded === 'object') {
        setPortfolioData(sanitizePortfolioData(decoded, defaultPortfolioData));
        setActiveIndex(0);
        setIsSharedView(true);
        setIsVisitorMode(true);
      } else {
        setIsSharedView(false);
        setIsVisitorMode(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // Sync to localStorage (skipped in shared view so visitor never overwrites their own draft)
  useEffect(() => {
    if (isSharedView) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(portfolioData));
    } catch (e) {
      console.error(e);
    }
  }, [portfolioData, isSharedView]);

  // Dynamic document title sync
  useEffect(() => {
    if (portfolioData.name && portfolioData.role) {
      document.title = `${portfolioData.name} — ${portfolioData.role}`;
    } else if (portfolioData.name) {
      document.title = portfolioData.name;
    }
  }, [portfolioData.name, portfolioData.role]);

  const mode = portfolioData.mode || 'dark';
  const isLight = mode === 'light';
  const currentTheme = getActiveTheme(portfolioData.theme, mode);
  const projects = portfolioData.projects || [];
  const totalProjects = projects.length || 1;
  const activeProject = projects[activeIndex] || projects[0];

  // Clamp activeIndex if project count shrinks
  useEffect(() => {
    if (activeIndex >= totalProjects) {
      setActiveIndex(Math.max(0, totalProjects - 1));
    }
  }, [totalProjects, activeIndex]);

  // Sync active project, theme & mode to URL hash (preserved in shared view)
  useEffect(() => {
    if (isSharedView) return;
    try {
      const params = new URLSearchParams();
      if (activeProject?.id) params.set('project', activeProject.id);
      params.set('theme', currentTheme.id);
      params.set('mode', mode);
      const nextHash = `#${params.toString()}`;
      if (window.location.hash !== nextHash) {
        window.history.replaceState(null, '', nextHash);
      }
    } catch {
      // Ignore history API restrictions in embedded contexts
    }
  }, [activeProject?.id, currentTheme.id, mode, isSharedView]);

  const toggleMode = useCallback(() => {
    setPortfolioData((prev) => ({
      ...prev,
      mode: prev.mode === 'light' ? 'dark' : 'light',
    }));
  }, []);

  const toggleViewMode = useCallback(() => {
    setViewMode((prev) => (prev === '3d' ? 'grid' : '3d'));
  }, []);

  const setTheme = useCallback((themeId) => {
    setPortfolioData((prev) => ({
      ...prev,
      theme: getActiveTheme(themeId, prev.mode).id,
    }));
  }, []);

  const resetDefault = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setPortfolioData(defaultPortfolioData);
    setActiveIndex(0);
  }, []);

  return {
    portfolioData,
    setPortfolioData,
    activeIndex,
    setActiveIndex,
    mode,
    isLight,
    currentTheme,
    projects,
    totalProjects,
    activeProject,
    toggleMode,
    setTheme,
    resetDefault,
    isVisitorMode,
    setIsVisitorMode,
    isSharedView,
    viewMode,
    setViewMode,
    toggleViewMode,
  };
}
