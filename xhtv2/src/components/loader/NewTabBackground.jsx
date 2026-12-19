import { useEffect, useRef } from 'react';

const LINK_DISTANCE = 150;
const MOUSE_RADIUS = 170;

const createParticles = (width, height) => {
  const count = Math.min(120, Math.max(40, Math.floor((width * height) / 14000)));
  return Array.from({ length: count }, () => {
    const bx = (Math.random() - 0.5) * 0.25;
    const by = (Math.random() - 0.5) * 0.25;
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      vx: bx,
      vy: by,
      bx,
      by,
      r: Math.random() * 1.2 + 0.6,
    };
  });
};

const NewTabBackground = ({ isLight = false, intensity = 1 }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = canvas.parentElement;
    const ctx = canvas.getContext('2d');
    const rgb = isLight ? '20,20,20' : '255,255,255';
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pointer = { x: -9999, y: -9999 };

    let width = 0;
    let height = 0;
    let particles = [];
    let time = 0;
    let frame = 0;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      width = container.clientWidth;
      height = container.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      particles = createParticles(width, height);
    };

    const update = () => {
      for (const p of particles) {
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 0 && dist < MOUSE_RADIUS) {
          const force = (1 - dist / MOUSE_RADIUS) * 0.05;
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force;
        }
        p.vx += (p.bx - p.vx) * 0.02;
        p.vy += (p.by - p.vy) * 0.02;
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;
        if (p.y < -20) p.y = height + 20;
        if (p.y > height + 20) p.y = -20;
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.globalAlpha = intensity;

      const radius = Math.max(width, height) * 0.45;
      for (let i = 0; i < 2; i++) {
        const gx = width * (0.5 + 0.35 * Math.sin(time * 0.0004 + i * 2.1));
        const gy = height * (0.5 + 0.3 * Math.cos(time * 0.0003 + i * 1.7));
        const glow = ctx.createRadialGradient(gx, gy, 0, gx, gy, radius);
        glow.addColorStop(0, `rgba(${rgb},${i === 0 ? 0.06 : 0.04})`);
        glow.addColorStop(1, `rgba(${rgb},0)`);
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, width, height);
      }

      ctx.lineWidth = 1;
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < LINK_DISTANCE) {
            ctx.strokeStyle = `rgba(${rgb},${(1 - d / LINK_DISTANCE) * 0.18})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      ctx.fillStyle = `rgba(${rgb},0.6)`;
      for (const p of particles) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = () => {
      time += 16;
      update();
      draw();
      frame = requestAnimationFrame(loop);
    };

    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    };
    const onPointerLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };

    resize();
    if (reduceMotion) {
      draw();
    } else {
      loop();
    }

    const observer = new ResizeObserver(() => {
      resize();
      if (reduceMotion) draw();
    });
    observer.observe(container);
    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerleave', onPointerLeave);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [isLight, intensity]);

  return (
    <>
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.55) 100%)',
        }}
      />
    </>
  );
};

export default NewTabBackground;
