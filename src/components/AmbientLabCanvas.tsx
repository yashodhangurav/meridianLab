import React, { useEffect, useRef } from 'react';

interface AmbientLabCanvasProps {
  mode: 'telemetry' | 'banner';
}

export const AmbientLabCanvas: React.FC<AmbientLabCanvasProps> = ({ mode }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReduced = motionQuery.matches;
    let animId = 0;
    let time = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = parent.clientWidth * dpr;
      canvas.height = parent.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const drawFrame = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      if (!prefersReduced) {
        time += 0.012;
      }

      if (mode === 'telemetry') {
        ctx.fillStyle = '#0B1528';
        ctx.fillRect(0, 0, w, h);

        // Subtle clinical calibration grid
        ctx.strokeStyle = 'rgba(232, 239, 251, 0.05)';
        ctx.lineWidth = 1;
        const step = 64;
        for (let x = 0; x < w; x += step) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          ctx.stroke();
        }
        for (let y = 0; y < h; y += step) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }

        // Smooth analytical assay spectral curves
        for (let band = 0; band < 4; band++) {
          ctx.beginPath();
          const baseY = h * (0.34 + band * 0.11);
          ctx.strokeStyle =
            band % 2 === 0 ? 'rgba(29, 95, 214, 0.48)' : 'rgba(13, 148, 136, 0.42)';
          ctx.lineWidth = band === 0 ? 2 : 1.3;
          for (let x = 0; x <= w; x += 6) {
            const norm = x / w;
            const spike =
              Math.exp(-Math.pow((norm - 0.35 - band * 0.06) * 9, 2)) * 68 +
              Math.exp(-Math.pow((norm - 0.68 + band * 0.04) * 12, 2)) * 46;
            const y =
              baseY -
              spike * Math.sin(time + band * 0.7) * 0.55 +
              Math.sin(norm * 10 + time * 1.4 + band) * 14;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      } else {
        // Atmospheric banner
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, '#0E2444');
        grad.addColorStop(0.55, '#123A6E');
        grad.addColorStop(1, '#0C3B4E');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        for (let i = 0; i < 6; i++) {
          const cx = w * (0.2 + i * 0.15) + Math.sin(time * 0.6 + i) * 30;
          const cy = h * (0.35 + (i % 2) * 0.25) + Math.cos(time * 0.5 + i) * 24;
          const rg = ctx.createRadialGradient(cx, cy, 10, cx, cy, 240);
          rg.addColorStop(0, i % 2 === 0 ? 'rgba(29, 95, 214, 0.28)' : 'rgba(13, 148, 136, 0.24)');
          rg.addColorStop(1, 'rgba(14, 36, 68, 0)');
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.arc(cx, cy, 240, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!prefersReduced) {
        animId = requestAnimationFrame(drawFrame);
      }
    };

    const handleMotionChange = () => {
      prefersReduced = motionQuery.matches;
      cancelAnimationFrame(animId);
      drawFrame();
    };

    motionQuery.addEventListener('change', handleMotionChange);
    drawFrame();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, [mode]);

  return <canvas ref={canvasRef} className="w-full h-full block" aria-hidden="true" />;
};
