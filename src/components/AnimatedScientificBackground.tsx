import React, { useEffect, useRef } from 'react';

export interface AnimatedScientificBackgroundProps {
  variant?: 'hero' | 'ambient';
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  z: number; // depth layer 0.25 .. 1.0
  radius: number;
  vx: number;
  vy: number;
  phase: number;
  color: 'blue' | 'cyan' | 'teal' | 'white';
  connectable: boolean;
}

interface FloatingDroplet {
  id: string;
  size: string;
  top: string;
  left: string;
  depth: 'far' | 'mid' | 'near';
  animClass: string;
  delay: string;
  opacity: number;
}

const HERO_DROPLETS: FloatingDroplet[] = [
  { id: 'd1', size: '6.8rem', top: '8%', left: '53%', depth: 'mid', animClass: 'sci-float-slow', delay: '0s', opacity: 0.78 },
  { id: 'd2', size: '3.2rem', top: '20%', left: '61%', depth: 'far', animClass: 'sci-float-drift', delay: '-4s', opacity: 0.55 },
  { id: 'd3', size: '9.4rem', top: '34%', left: '66%', depth: 'far', animClass: 'sci-float-slow', delay: '-8s', opacity: 0.45 },
  { id: 'd4', size: '4.4rem', top: '42%', left: '7.5%', depth: 'mid', animClass: 'sci-float-drift', delay: '-2s', opacity: 0.72 },
  { id: 'd5', size: '5.6rem', top: '63%', left: '10%', depth: 'mid', animClass: 'sci-float-slow', delay: '-11s', opacity: 0.68 },
  { id: 'd6', size: '2.6rem', top: '76%', left: '19%', depth: 'near', animClass: 'sci-float-drift', delay: '-6s', opacity: 0.8 },
  { id: 'd7', size: '7.4rem', top: '79%', left: '30%', depth: 'far', animClass: 'sci-float-slow', delay: '-14s', opacity: 0.42 },
  { id: 'd8', size: '4.6rem', top: '85%', left: '4%', depth: 'near', animClass: 'sci-float-drift', delay: '-9s', opacity: 0.74 },
  { id: 'd9', size: '5.2rem', top: '62%', left: '59%', depth: 'mid', animClass: 'sci-float-slow', delay: '-5s', opacity: 0.65 },
  { id: 'd10', size: '8.2rem', top: '78%', left: '92%', depth: 'near', animClass: 'sci-float-drift', delay: '-12s', opacity: 0.72 },
];

const AMBIENT_DROPLETS: FloatingDroplet[] = [
  { id: 'a1', size: '8.2rem', top: '12%', left: '84%', depth: 'far', animClass: 'sci-float-slow', delay: '-3s', opacity: 0.56 },
  { id: 'a2', size: '5.0rem', top: '42%', left: '6%', depth: 'mid', animClass: 'sci-float-drift', delay: '-9s', opacity: 0.52 },
  { id: 'a3', size: '6.8rem', top: '74%', left: '80%', depth: 'mid', animClass: 'sci-float-slow', delay: '-15s', opacity: 0.54 },
  { id: 'a4', size: '3.6rem', top: '24%', left: '14%', depth: 'far', animClass: 'sci-float-drift', delay: '-6s', opacity: 0.44 },
  { id: 'a5', size: '4.4rem', top: '62%', left: '46%', depth: 'far', animClass: 'sci-float-slow', delay: '-12s', opacity: 0.4 },
  { id: 'a6', size: '3.0rem', top: '86%', left: '22%', depth: 'near', animClass: 'sci-float-drift', delay: '-2s', opacity: 0.55 },
];

/**
 * Generates deterministic 3D-shaded DNA double-helix SVG geometry once at module load
 * so there is zero runtime geometry recomputation or React re-rendering.
 */
function buildDnaHelixGeometry() {
  const height = 820;
  const centerX = 210;
  const amp = 88;
  const freq = 0.0155;

  const strandAPoints: string[] = [];
  const strandBPoints: string[] = [];
  const rungs: { x1: number; x2: number; y: number; depthOpacity: number }[] = [];

  for (let y = 0; y <= height; y += 10) {
    const angle = y * freq;
    const x1 = centerX + amp * Math.sin(angle);
    const x2 = centerX + amp * Math.sin(angle + Math.PI);
    strandAPoints.push(`${y === 0 ? 'M' : 'L'}${x1.toFixed(1)},${y}`);
    strandBPoints.push(`${y === 0 ? 'M' : 'L'}${x2.toFixed(1)},${y}`);

    if (y >= 20 && y <= height - 20 && y % 30 === 0) {
      const cosFactor = Math.abs(Math.cos(angle));
      if (Math.abs(x1 - x2) > 22) {
        rungs.push({
          x1: Math.min(x1, x2) + 8,
          x2: Math.max(x1, x2) - 8,
          y,
          depthOpacity: 0.48 + (1 - cosFactor) * 0.42,
        });
      }
    }
  }

  return {
    strandA: strandAPoints.join(' '),
    strandB: strandBPoints.join(' '),
    rungs,
  };
}

const DNA_GEOMETRY = buildDnaHelixGeometry();

const DnaHelixSvg: React.FC<{ idPrefix: string; blurred?: boolean }> = ({
  idPrefix,
  blurred = false,
}) => (
  <svg viewBox="0 0 420 820" fill="none" className="w-full h-full overflow-visible">
    <defs>
      <linearGradient id={`${idPrefix}-ribbon`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
        <stop offset="48%" stopColor="#E6F4FE" stopOpacity="0.82" />
        <stop offset="100%" stopColor="#BAE6FD" stopOpacity="0.65" />
      </linearGradient>
      <linearGradient id={`${idPrefix}-ribbon-alt`} x1="100%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#F0F9FF" stopOpacity="0.92" />
        <stop offset="55%" stopColor="#D7EEFC" stopOpacity="0.78" />
        <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.88" />
      </linearGradient>
      <linearGradient id={`${idPrefix}-rung`} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
        <stop offset="50%" stopColor="#E0F2FE" stopOpacity="0.72" />
        <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.88" />
      </linearGradient>
      {blurred && (
        <filter id={`${idPrefix}-blur`} x="-25%" y="-15%" width="150%" height="130%">
          <feGaussianBlur stdDeviation="5.5" />
        </filter>
      )}
    </defs>

    <g filter={blurred ? `url(#${idPrefix}-blur)` : undefined}>
      {/* Base-pair rungs */}
      {DNA_GEOMETRY.rungs.map((r, idx) => (
        <g key={idx} opacity={r.depthOpacity}>
          <line
            x1={r.x1}
            y1={r.y}
            x2={r.x2}
            y2={r.y}
            stroke={`url(#${idPrefix}-rung)`}
            strokeWidth="11"
            strokeLinecap="round"
          />
          <line
            x1={r.x1 + 3}
            y1={r.y - 2.2}
            x2={r.x2 - 3}
            y2={r.y - 2.2}
            stroke="rgba(255,255,255,0.75)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>
      ))}

      {/* Back & Front Twisted Backbone Strands */}
      <path
        d={DNA_GEOMETRY.strandB}
        stroke={`url(#${idPrefix}-ribbon-alt)`}
        strokeWidth="22"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={DNA_GEOMETRY.strandB}
        stroke="rgba(186, 230, 253, 0.55)"
        strokeWidth="23"
        strokeLinecap="round"
        strokeOpacity="0.35"
      />

      <path
        d={DNA_GEOMETRY.strandA}
        stroke={`url(#${idPrefix}-ribbon)`}
        strokeWidth="24"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={DNA_GEOMETRY.strandA}
        stroke="rgba(255, 255, 255, 0.9)"
        strokeWidth="6"
        strokeLinecap="round"
        strokeOpacity="0.7"
      />
    </g>
  </svg>
);

export const AnimatedScientificBackground: React.FC<AnimatedScientificBackgroundProps> = ({
  variant = 'hero',
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const parallaxMidRef = useRef<HTMLDivElement | null>(null);
  const parallaxNearRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReduced = motionQuery.matches;

    let animId = 0;
    let time = 0;
    let width = 0;
    let height = 0;

    // Smoothed pointer & scroll parallax targets (no React state re-renders)
    let targetPx = 0;
    let targetPy = 0;
    let currentPx = 0;
    let currentPy = 0;

    const count = variant === 'hero' ? 46 : 36;
    const colors: Particle['color'][] = ['blue', 'cyan', 'teal', 'white'];
    const particles: Particle[] = Array.from({ length: count }, (_, i) => {
      const z = 0.28 + ((i * 19) % 72) / 100;
      const angle = ((i * 137.5) % 360) * (Math.PI / 180);
      const speed = (0.00009 + (i % 5) * 0.000025) * (0.55 + z * 0.65);
      return {
        x: ((i * 73 + 17) % 100) / 100,
        y: ((i * 41 + 29) % 100) / 100,
        z,
        radius: (variant === 'hero' ? 1.8 : 1.5) + (i % 4) * 1.15 * z,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        phase: i * 0.85,
        color: colors[i % colors.length],
        connectable: i % 5 !== 4,
      };
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (prefersReduced) return;
      targetPx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      targetPy = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };

    const onScroll = () => {
      if (prefersReduced) return;
      const scrollRatio = Math.min(window.scrollY / 900, 1.5);
      targetPy = scrollRatio * 0.7;
    };

    const drawFrame = (animateStep: boolean) => {
      if (!width || !height) return;
      ctx.clearRect(0, 0, width, height);

      if (animateStep) {
        time += 0.01;
        currentPx += (targetPx - currentPx) * 0.04;
        currentPy += (targetPy - currentPy) * 0.04;

        if (parallaxMidRef.current) {
          parallaxMidRef.current.style.transform = `translate3d(${(currentPx * -10).toFixed(
            2,
          )}px, ${(currentPy * -8).toFixed(2)}px, 0)`;
        }
        if (parallaxNearRef.current) {
          parallaxNearRef.current.style.transform = `translate3d(${(currentPx * 16).toFixed(
            2,
          )}px, ${(currentPy * 14).toFixed(2)}px, 0)`;
        }

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x = (p.x + p.vx + Math.sin(time * 0.45 + p.phase) * 0.00004 + 1) % 1;
          p.y = (p.y + p.vy + Math.cos(time * 0.4 + p.phase) * 0.00004 + 1) % 1;
        }
      }

      const maxDist = variant === 'hero' ? 185 : 165;
      const alphaScale = variant === 'hero' ? 1 : 0.82;

      // Compute parallax-adjusted screen coordinates
      const coords = particles.map((p) => ({
        x: p.x * width + currentPx * 22 * p.z,
        y: p.y * height + currentPy * 18 * p.z,
        p,
      }));

      // Thin subtle connecting lines between nearby selected particles
      ctx.lineWidth = variant === 'hero' ? 0.9 : 0.7;
      for (let i = 0; i < coords.length; i++) {
        const a = coords[i];
        if (!a.p.connectable) continue;
        for (let j = i + 1; j < coords.length; j++) {
          const b = coords[j];
          if (!b.p.connectable) continue;
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < maxDist) {
            const strength = 1 - dist / maxDist;
            const lineAlpha = strength * (0.17 * Math.min(a.p.z, b.p.z)) * alphaScale;
            ctx.strokeStyle =
              a.p.color === 'teal' || b.p.color === 'teal'
                ? `rgba(13, 148, 136, ${lineAlpha.toFixed(3)})`
                : `rgba(29, 95, 214, ${lineAlpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Draw depth-layered molecular particles (blue, cyan, teal, white)
      for (let i = 0; i < coords.length; i++) {
        const { x, y, p } = coords[i];
        const baseAlpha = (0.28 + p.z * 0.45) * alphaScale;

        let fill: string;
        let glow: string;
        if (p.color === 'cyan') {
          fill = `rgba(56, 189, 248, ${baseAlpha.toFixed(3)})`;
          glow = `rgba(125, 211, 252, ${(baseAlpha * 0.38).toFixed(3)})`;
        } else if (p.color === 'teal') {
          fill = `rgba(13, 148, 136, ${baseAlpha.toFixed(3)})`;
          glow = `rgba(45, 212, 191, ${(baseAlpha * 0.32).toFixed(3)})`;
        } else if (p.color === 'white') {
          fill = `rgba(255, 255, 255, ${Math.min(0.92, baseAlpha + 0.25).toFixed(3)})`;
          glow = `rgba(186, 230, 253, ${(baseAlpha * 0.55).toFixed(3)})`;
        } else {
          fill = `rgba(29, 95, 214, ${baseAlpha.toFixed(3)})`;
          glow = `rgba(96, 165, 250, ${(baseAlpha * 0.35).toFixed(3)})`;
        }

        // Soft depth halo
        const haloR = p.radius * (p.z < 0.5 ? 3.2 : 2.3);
        const halo = ctx.createRadialGradient(x, y, 0, x, y, haloR);
        halo.addColorStop(0, glow);
        halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(x, y, haloR, 0, Math.PI * 2);
        ctx.fill();

        // Core sphere
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.arc(x, y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = () => {
      drawFrame(!prefersReduced);
      if (!prefersReduced) {
        animId = requestAnimationFrame(loop);
      }
    };

    const handleMotionChange = () => {
      prefersReduced = motionQuery.matches;
      cancelAnimationFrame(animId);
      if (prefersReduced) {
        if (parallaxMidRef.current) parallaxMidRef.current.style.transform = '';
        if (parallaxNearRef.current) parallaxNearRef.current.style.transform = '';
        drawFrame(false);
      } else {
        animId = requestAnimationFrame(loop);
      }
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    motionQuery.addEventListener('change', handleMotionChange);

    if (prefersReduced) {
      drawFrame(false);
    } else {
      animId = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, [variant]);

  const droplets = variant === 'hero' ? HERO_DROPLETS : AMBIENT_DROPLETS;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-hidden ${className}`}
      style={{
        background:
          variant === 'hero'
            ? 'linear-gradient(135deg, #FAFCFF 0%, #EFF6FE 46%, #E2F0FC 78%, #D7EAFA 100%)'
            : 'linear-gradient(145deg, #FAFCFF 0%, #F1F7FE 52%, #E5F1FC 100%)',
      }}
    >
      {/* Ambient Radial Illumination Blooms */}
      <div
        className="absolute inset-0"
        style={{
          background:
            variant === 'hero'
              ? 'radial-gradient(circle at 28% 58%, rgba(186, 230, 253, 0.42) 0%, rgba(255,255,255,0) 48%), radial-gradient(circle at 76% 42%, rgba(29, 95, 214, 0.11) 0%, rgba(13, 148, 136, 0.05) 36%, rgba(255,255,255,0) 64%)'
              : 'radial-gradient(circle at 82% 24%, rgba(186, 230, 253, 0.38) 0%, rgba(255,255,255,0) 52%), radial-gradient(circle at 16% 78%, rgba(29, 95, 214, 0.09) 0%, rgba(255,255,255,0) 50%)',
        }}
      />

      {/* Far-Depth Bokeh DNA Helix */}
      <div ref={parallaxMidRef} className="absolute inset-0 will-change-transform">
        {variant === 'hero' ? (
          <>
            <div
              className="absolute -top-[16%] -left-[8%] w-[34rem] md:w-[44rem] h-[72rem] opacity-50 sci-dna-float-far"
              style={{ transform: 'rotate(36deg)' }}
            >
              <DnaHelixSvg idPrefix="dna-far" blurred />
            </div>

            {/* Right Foreground/Midground Translucent DNA Double Helix */}
            <div
              className="absolute -bottom-[14%] right-[-8%] md:right-[1%] w-[36rem] md:w-[50rem] h-[86rem] opacity-85 sci-dna-float-near"
              style={{ transform: 'rotate(32deg)' }}
            >
              <DnaHelixSvg idPrefix="dna-near" />
            </div>
          </>
        ) : (
          <div
            className="absolute -bottom-[18%] -right-[6%] w-[32rem] md:w-[42rem] h-[74rem] opacity-40 sci-dna-float-far"
            style={{ transform: 'rotate(34deg)' }}
          >
            <DnaHelixSvg idPrefix="dna-ambient" blurred />
          </div>
        )}
      </div>

      {/* Dynamic Particle Network Canvas (blue, light cyan, teal, white + connecting lines) */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />

      {/* Translucent 3D Molecular Glass Sphere (Nucleus + Membrane + Orbiting Micro-Vesicles) & Droplets */}
      <div ref={parallaxNearRef} className="absolute inset-0 will-change-transform">
        {variant === 'hero' && (
          <div className="absolute left-[26%] sm:left-[30%] lg:left-[38%] top-[68%] lg:top-[50%] -translate-x-1/2 -translate-y-1/2">
            <div className="sci-cell-orbit relative w-[23rem] h-[23rem] sm:w-[29rem] sm:h-[29rem] lg:w-[33rem] lg:h-[33rem] rounded-full sci-glass-cell">
              {/* Top-left bright specular arc */}
              <span className="sci-cell-highlight" />
              {/* Lower cyan caustic refraction rim */}
              <span className="sci-cell-caustic" />

              {/* Translucent Inner Nucleus Sphere */}
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[38%] h-[38%] rounded-full sci-glass-nucleus sci-nucleus-pulse" />

              {/* Orbiting Internal Molecular Vesicles */}
              <span className="sci-vesicle" style={{ width: '11%', height: '11%', top: '20%', left: '34%', animationDelay: '0s' }} />
              <span className="sci-vesicle" style={{ width: '9%', height: '9%', top: '28%', left: '68%', animationDelay: '-3s' }} />
              <span className="sci-vesicle" style={{ width: '12%', height: '12%', top: '63%', left: '71%', animationDelay: '-6s' }} />
              <span className="sci-vesicle" style={{ width: '10%', height: '10%', top: '71%', left: '32%', animationDelay: '-9s' }} />
              <span className="sci-vesicle" style={{ width: '8%', height: '8%', top: '42%', left: '16%', animationDelay: '-12s' }} />
              <span className="sci-vesicle" style={{ width: '7.5%', height: '7.5%', top: '16%', left: '53%', animationDelay: '-15s' }} />
            </div>
          </div>
        )}

        {/* Depth-Layered Translucent Floating Droplet Spheres */}
        {droplets.map((d) => (
          <div
            key={d.id}
            className={`absolute rounded-full sci-glass-droplet ${d.animClass} ${
              d.depth === 'far' ? 'blur-[2.5px]' : d.depth === 'mid' ? 'blur-[0.6px]' : ''
            }`}
            style={{
              width: d.size,
              height: d.size,
              top: d.top,
              left: d.left,
              opacity: d.opacity,
              animationDelay: d.delay,
            }}
          />
        ))}
      </div>
    </div>
  );
};
