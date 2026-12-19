/**
 * A short confetti burst on a canvas. Particles are plain squares and circles,
 * the loop stops itself, and the canvas is left clean, so this stays cheap on a
 * low-end Android.
 */

const COLORS = ['#4FA88A', '#E39B5C', '#BFE6D5', '#1F2A44', '#F2C14E', '#9ED8C2'];

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vr: number;
  color: string;
  round: boolean;
  life: number;
}

let running = 0;

export function burst(canvas: HTMLCanvasElement, opts: { count?: number; spread?: number } = {}) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.clientWidth || 320;
  const h = canvas.clientHeight || 420;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const count = opts.count ?? 70;
  const spread = opts.spread ?? 1;
  const parts: Particle[] = [];
  for (let i = 0; i < count; i += 1) {
    const angle = (-Math.PI / 2) + (Math.random() - 0.5) * 2.1 * spread;
    const speed = 3.2 + Math.random() * 5.4;
    parts.push({
      x: w / 2 + (Math.random() - 0.5) * w * 0.5,
      y: h * 0.42 + (Math.random() - 0.5) * 40,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 5 + Math.random() * 7,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      round: Math.random() > 0.55,
      life: 1,
    });
  }

  running += 1;
  const myRun = running;
  let last = performance.now();

  const frame = (now: number) => {
    if (myRun !== running) return;
    const dt = Math.min((now - last) / 16.7, 2.2);
    last = now;
    ctx.clearRect(0, 0, w, h);
    let alive = 0;

    for (const p of parts) {
      p.vy += 0.16 * dt;
      p.vx *= 0.995;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      if (p.y > h * 0.78) p.life -= 0.02 * dt;
      if (p.life <= 0 || p.y > h + 30) continue;
      alive += 1;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.round) {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
      }
      ctx.restore();
    }

    if (alive > 0) {
      requestAnimationFrame(frame);
    } else {
      ctx.clearRect(0, 0, w, h);
    }
  };

  requestAnimationFrame(frame);
}
