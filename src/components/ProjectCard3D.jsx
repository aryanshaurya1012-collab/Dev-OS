import { useRef, useState, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { easing } from 'maath';
import { ArrowUpRight } from 'lucide-react';

function createRadialTexture(innerRgba, midRgba) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  grad.addColorStop(0, innerRgba);
  grad.addColorStop(0.5, midRgba);
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

const BACKPLATE_GEOMETRY = new THREE.PlaneGeometry(5.6, 6.9);
const FLOOR_SHADOW_GEOMETRY = new THREE.PlaneGeometry(4.8, 2.4);
const BACKPLATE_GLOW_TEX = createRadialTexture(
  'rgba(255, 255, 255, 0.95)',
  'rgba(255, 255, 255, 0.32)'
);
const FLOOR_SHADOW_TEX = createRadialTexture(
  'rgba(0, 0, 0, 0.45)',
  'rgba(0, 0, 0, 0.16)'
);

function getWrappedDistance(index, currentIndex, totalProjects) {
  if (totalProjects >= 3) {
    let d = (((index - currentIndex) % totalProjects) + totalProjects) % totalProjects;
    if (d > totalProjects / 2) d -= totalProjects;
    return d;
  }
  return index - currentIndex;
}

function NodeMotif({ variant, color }) {
  switch (variant % 5) {
    case 0:
      return (
        <svg viewBox="0 0 64 24" className="w-16 h-6 opacity-80" fill="none">
          <path
            d="M2 12 Q10 3 18 12 T34 12 T50 12 T62 12"
            stroke={color}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="18" cy="12" r="2" fill={color} />
          <circle cx="50" cy="12" r="2" fill={color} />
        </svg>
      );
    case 1:
      return (
        <svg viewBox="0 0 64 24" className="w-16 h-6 opacity-80" fill="none">
          <rect x="6" y="6" width="12" height="12" rx="2" stroke={color} strokeWidth="1.4" />
          <rect x="26" y="4" width="12" height="16" rx="2" stroke={color} strokeWidth="1.4" />
          <rect x="46" y="8" width="12" height="8" rx="2" stroke={color} strokeWidth="1.4" />
        </svg>
      );
    case 2:
      return (
        <svg viewBox="0 0 64 24" className="w-16 h-6 opacity-80" fill="none">
          <ellipse cx="32" cy="12" rx="22" ry="7" stroke={color} strokeWidth="1.3" />
          <ellipse cx="32" cy="12" rx="11" ry="7" stroke={color} strokeWidth="1.3" />
          <circle cx="32" cy="12" r="2.2" fill={color} />
        </svg>
      );
    case 3:
      return (
        <svg viewBox="0 0 64 24" className="w-16 h-6 opacity-80" fill="none">
          <path
            d="M4 18 L16 6 L28 16 L40 5 L52 15 L60 8"
            stroke={color}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 24" className="w-16 h-6 opacity-80" fill="none">
          <polygon points="32,3 44,12 32,21 20,12" stroke={color} strokeWidth="1.4" />
          <line x1="6" y1="12" x2="18" y2="12" stroke={color} strokeWidth="1.4" />
          <line x1="46" y1="12" x2="58" y2="12" stroke={color} strokeWidth="1.4" />
        </svg>
      );
  }
}

export default function ProjectCard3D({
  project,
  index,
  totalProjects = 1,
  smoothIndex,
  spacing = 5.5,
  onSelectProject,
  onInspectProject,
  isModalOpen = false,
  wasDraggedRef,
  onHoverChange,
  reducedMotion = false,
  themeConfig,
  mode = 'dark',
}) {
  const groupRef = useRef(null);
  const shadowMeshRef = useRef(null);
  const shadowMatRef = useRef(null);
  const backplateMatRef = useRef(null);
  const cardOuterRef = useRef(null);
  const domHoveredRef = useRef(false);
  const hoverFactorRef = useRef(0);
  const currentTiltRef = useRef({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);
  const [coverFailed, setCoverFailed] = useState(false);

  const isLight = mode === 'light';
  const paddedIndex = String(index + 1).padStart(2, '0');
  const paddedTotal = String(totalProjects).padStart(2, '0');
  const hasCover = Boolean(project?.coverImage?.trim()) && !coverFailed;

  useEffect(() => {
    setCoverFailed(false);
  }, [project?.coverImage]);

  const syncHoverState = () => {
    const nextHovered = !isModalOpen && domHoveredRef.current;
    setHovered(nextHovered);
    onHoverChange?.(nextHovered);
    document.body.style.cursor = nextHovered ? 'pointer' : 'auto';
  };

  useEffect(() => {
    if (isModalOpen) {
      domHoveredRef.current = false;
      setHovered(false);
      onHoverChange?.(false);
      document.body.style.cursor = 'auto';
    }
  }, [isModalOpen, onHoverChange]);

  useEffect(() => {
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, []);

  // Parse tech stack into individual tags
  const techList = useMemo(() => {
    if (Array.isArray(project?.tech) && project.tech.length > 0) {
      return project.tech;
    }
    if (typeof project?.tech === 'string') {
      return project.tech.split(',').map((t) => t.trim()).filter(Boolean);
    }
    return ['React', 'TypeScript', 'WebGL'];
  }, [project]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    const dt = Math.min(delta, 0.1);

    // Real-time shortest wrapped distance from active camera focus
    const currentIndex = smoothIndex?.current ?? 0;
    const dist = getWrappedDistance(index, currentIndex, totalProjects);
    const absDist = Math.abs(dist);
    const isActive = absDist < 0.45;
    const isFarBack = totalProjects >= 3 && absDist > 2.2;
    const isHoverActive = hovered && !isModalOpen && !isFarBack;

    // Fade cards smoothly near the far wrap boundary so ring transitions look seamless
    let wrapOpacity = 1;
    if (totalProjects === 3 && absDist > 1.35) {
      wrapOpacity = Math.max(0, 1 - (absDist - 1.35) / 0.15);
    } else if (totalProjects >= 4 && absDist > 2.1) {
      wrapOpacity = Math.max(0, 1 - (absDist - 2.1) / 0.2);
    }

    // Smooth hover lift, scale, and restrained 3D tilt (active card only)
    easing.damp(hoverFactorRef, 'current', isHoverActive ? 1 : 0, 0.16, dt);
    const isActiveTilt = isActive && isHoverActive;
    const tiltStrength = reducedMotion ? 0 : 0.08;
    const targetTiltX = isActiveTilt ? state.pointer.y * tiltStrength : 0;
    const targetTiltY = isActiveTilt ? state.pointer.x * -tiltStrength : 0;
    easing.damp(currentTiltRef.current, 'x', targetTiltX, 0.2, dt);
    easing.damp(currentTiltRef.current, 'y', targetTiltY, 0.2, dt);

    // Subtle organic breathing float (disabled if prefers-reduced-motion)
    const floatY = reducedMotion
      ? 0
      : Math.sin(state.clock.elapsedTime * 1.1 + index * 1.35) *
        0.045 *
        (1 - hoverFactorRef.current * 0.65);

    // Cylindrical curved 3D arch trajectory (steady lift on side cards, stronger on active)
    const targetX = dist * spacing;
    const baseZ = -Math.min(7.5, Math.pow(absDist, 1.15) * 1.8);
    const zLift = isActive ? 0.35 : 0.22;
    const targetZ = baseZ + hoverFactorRef.current * zLift;

    // Softened arch yaw angle keeps 3D curvature without steep perspective smearing
    const baseRotY = -Math.max(-0.38, Math.min(0.38, dist * 0.19));

    // Scale: Active center monolith commands focus
    const baseScale = Math.max(0.78, 1.0 - Math.min(1.2, absDist) * 0.16);
    const scaleBoost = isActive ? 0.03 : 0.02;
    const targetScale = baseScale * (1 + hoverFactorRef.current * scaleBoost);

    // Frame-perfect positioning: arch moves in unison while hover tilts smoothly
    groupRef.current.position.set(targetX, floatY, targetZ);
    groupRef.current.rotation.set(
      currentTiltRef.current.x,
      baseRotY + currentTiltRef.current.y,
      0
    );
    groupRef.current.scale.set(targetScale, targetScale, targetScale);
    groupRef.current.updateMatrixWorld(true);

    // Grounded shadow follows card horizontally & scales softly with arch depth
    if (shadowMeshRef.current && shadowMatRef.current) {
      shadowMeshRef.current.position.set(targetX, -3.875, targetZ);
      shadowMeshRef.current.rotation.set(-Math.PI / 2, 0, baseRotY);
      const shadowScale = baseScale * (1 - hoverFactorRef.current * 0.08);
      shadowMeshRef.current.scale.set(shadowScale, shadowScale, 1);
      const shadowOpacity =
        Math.max(0.12, 1 - absDist * 0.25) * (isLight ? 0.22 : 0.68) * wrapOpacity;
      easing.damp(shadowMatRef.current, 'opacity', shadowOpacity, 0.2, dt);
    }

    // Glowing backplate aura opacity
    if (backplateMatRef.current) {
      const glowTarget =
        (isActive
          ? isLight
            ? 0.16
            : 0.52
          : isHoverActive
          ? isLight
            ? 0.12
            : 0.28
          : 0.0) * wrapOpacity;
      easing.damp(backplateMatRef.current, 'opacity', glowTarget, 0.2, dt);
    }

    // Sync wrapped CSS3D card opacity, visibility & pointer interactivity without re-renders
    if (cardOuterRef.current) {
      cardOuterRef.current.style.opacity = wrapOpacity.toFixed(3);
      const isHidden = isFarBack || wrapOpacity <= 0.01;
      cardOuterRef.current.style.visibility = isHidden ? 'hidden' : 'visible';
      cardOuterRef.current.style.pointerEvents =
        isModalOpen || isHidden ? 'none' : 'auto';
    }
  });

  const handleCardClick = (e) => {
    e.stopPropagation();
    if (wasDraggedRef?.current) return;
    const currentIndex = smoothIndex?.current ?? 0;
    const dist = Math.abs(getWrappedDistance(index, currentIndex, totalProjects));
    if (dist < 0.45) {
      onInspectProject(project);
    } else {
      onSelectProject(index);
    }
  };

  return (
    <>
      {/* Grounded Studio Floor Shadow */}
      {FLOOR_SHADOW_TEX && (
        <mesh ref={shadowMeshRef} geometry={FLOOR_SHADOW_GEOMETRY}>
          <meshBasicMaterial
            ref={shadowMatRef}
            map={FLOOR_SHADOW_TEX}
            transparent
            opacity={0.35}
            depthWrite={false}
          />
        </mesh>
      )}

      <group ref={groupRef}>
        {/* Soft Radial Glowing Backplate Aura */}
        <mesh position={[0, 0, -0.08]} geometry={BACKPLATE_GEOMETRY}>
          <meshBasicMaterial
            ref={backplateMatRef}
            map={BACKPLATE_GLOW_TEX}
            color={project.accent || themeConfig?.accent || '#a78bfa'}
            transparent
            opacity={0}
            depthWrite={false}
          />
        </mesh>

        {/* Editorial HTML Card with Supersampled Integrated Chamfered CSS3D Bezel */}
        <Html
          transform
          distanceFactor={4.1}
          position={[0, 0, 0]}
          center
          style={{ pointerEvents: isModalOpen ? 'none' : 'auto' }}
        >
          <div
            ref={cardOuterRef}
            onPointerEnter={() => {
              domHoveredRef.current = true;
              syncHoverState();
            }}
            onPointerLeave={() => {
              domHoveredRef.current = false;
              syncHoverState();
            }}
            onClick={handleCardClick}
            className={`p-[6px] rounded-[22px] border cursor-pointer select-none antialiased transition-[background-color,border-color,box-shadow] duration-300 ${
              isLight
                ? 'bg-white/95 border-zinc-200/90 shadow-[0_18px_45px_rgba(0,0,0,0.12),0_4px_12px_rgba(0,0,0,0.06)]'
                : 'border-white/15 shadow-[0_28px_70px_rgba(0,0,0,0.85)]'
            } ${
              hovered && !isModalOpen
                ? isLight
                  ? 'shadow-[0_24px_55px_rgba(0,0,0,0.18),0_6px_16px_rgba(0,0,0,0.08)] border-zinc-300'
                  : 'shadow-[0_32px_80px_rgba(0,0,0,0.9),0_0_36px_rgba(255,255,255,0.14)] border-white/25'
                : ''
            }`}
            style={{
              backfaceVisibility: 'hidden',
              WebkitFontSmoothing: 'antialiased',
              textRendering: 'optimizeLegibility',
              ...(isLight
                ? {}
                : {
                    backgroundColor: themeConfig?.cardMeshColor || '#1c1626',
                    backgroundImage:
                      'linear-gradient(145deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.02) 45%, rgba(0,0,0,0.28) 100%)',
                  }),
            }}
          >
            <div
              className={`w-[420px] h-[548px] rounded-2xl p-7 flex flex-col justify-between transition-[background-color,border-color,color] duration-300 relative overflow-hidden border antialiased ${
                isLight
                  ? 'bg-white border-zinc-200/80 text-zinc-950'
                  : 'bg-[#0a080e] border-white/10 text-white'
              }`}
              style={{
                backgroundColor: isLight ? '#ffffff' : '#0a080e',
              }}
            >
            {/* Accent Glow Top Highlight */}
            <div
              className={`absolute -top-20 -right-20 w-44 h-44 rounded-full blur-3xl pointer-events-none ${
                isLight ? 'opacity-20' : 'opacity-35'
              }`}
              style={{ backgroundColor: project.accent || themeConfig?.accent || '#a78bfa' }}
            />

            {/* Editorial Poster Header */}
            <div className="relative z-10">
              <div
                className={`flex items-center justify-between pb-3.5 mb-4 border-b ${
                  isLight ? 'border-zinc-200' : 'border-white/15'
                }`}
              >
                <span
                  className={`font-mono text-xs tracking-[0.2em] font-bold ${
                    isLight ? 'text-zinc-950' : 'text-white/90 font-semibold'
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
                      isLight ? 'text-zinc-800' : 'text-zinc-400 font-semibold'
                    }`}
                  >
                    {project.year || '2026'}
                  </span>
                </div>
              </div>

              {/* Display Typography */}
              <h2
                className={`font-serif text-5xl tracking-tight leading-none mb-3.5 ${
                  isLight ? 'text-zinc-950 font-bold' : 'text-white drop-shadow-md font-normal'
                }`}
              >
                {project.title}
              </h2>

              {/* Description */}
              <p
                className={`font-sans text-[13px] leading-relaxed line-clamp-3 ${
                  isLight ? 'text-zinc-900 font-medium' : 'text-zinc-300 font-normal'
                }`}
              >
                {project.description}
              </p>
            </div>

            {/* Visual Cover Banner Accent / Optional Cover Image */}
            <div className="relative z-10 my-auto py-1">
              {hasCover ? (
                <div
                  className={`h-20 rounded-xl border overflow-hidden relative ${
                    isLight ? 'border-zinc-200 bg-zinc-100' : 'border-white/15 bg-black/40'
                  }`}
                >
                  <img
                    src={project.coverImage}
                    alt={project.title}
                    onError={() => setCoverFailed(true)}
                    className="w-full h-full object-cover"
                    draggable={false}
                  />
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: `linear-gradient(180deg, transparent 35%, ${
                        isLight ? 'rgba(255,255,255,0.6)' : 'rgba(10,8,14,0.75)'
                      } 100%)`,
                    }}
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
                  className={`h-14 rounded-xl border flex items-center justify-between px-4 ${
                    isLight ? 'bg-zinc-50 border-zinc-200' : 'border-white/10'
                  }`}
                  style={{
                    background: isLight
                      ? `linear-gradient(90deg, ${project.accent}18 0%, rgba(0,0,0,0.03) 100%)`
                      : `linear-gradient(90deg, ${project.accent}18 0%, rgba(255,255,255,0.02) 100%)`,
                  }}
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-2 h-2 rounded-full animate-ping"
                      style={{ backgroundColor: project.accent }}
                    />
                    <span
                      className={`font-sans text-[11px] uppercase tracking-widest font-bold ${
                        isLight ? 'text-zinc-950' : 'text-zinc-300 font-semibold'
                      }`}
                    >
                      {project.metric || 'Interactive Node'}
                    </span>
                  </div>
                  <NodeMotif
                    variant={index}
                    color={project.accent || themeConfig?.accent || '#a78bfa'}
                  />
                </div>
              )}
            </div>

            {/* Action Footer */}
            <div
              className={`relative z-10 border-t pt-3.5 ${
                isLight ? 'border-zinc-200' : 'border-white/15'
              }`}
            >
              {/* Tech Stack Pills */}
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

              {/* Live Case Study CTA Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (wasDraggedRef?.current) return;
                  onInspectProject(project);
                }}
                className={`w-full py-2.5 px-4 rounded-xl font-sans text-xs font-bold tracking-wider uppercase transition-all flex items-center justify-between group/btn cursor-pointer ${
                  isLight
                    ? 'bg-zinc-950 hover:bg-black text-white shadow-md'
                    : 'bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold'
                }`}
              >
                <span>Explore Case Study</span>
                <ArrowUpRight
                  size={14}
                  className="group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform"
                />
              </button>
            </div>
            </div>
          </div>
        </Html>
      </group>
    </>
  );
}
