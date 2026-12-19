import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';

/**
 * Finger tracing over any Arabic glyph, with no hand-made path data.
 *
 * The letter is drawn once into an offscreen canvas and read back as an ink
 * mask. While the child draws, each finger point marks the mask cells it passes
 * over, so "how much of the letter did you cover" is a real measurement, and
 * "did you stay on the letter" is a second one. That means the same board works
 * for every letter and number, and a child who scribbles across the screen does
 * not pass: they cover the shape but miss the ink.
 */

const MASK = 150;
const FAMILY = '"Noto Naskh Arabic", serif';
const INK_COLOR = '#E8D9BC';

interface Fit {
  size: number;
  ascent: number;
  descent: number;
}

function fitFont(ctx: CanvasRenderingContext2D, glyph: string, box: number): Fit {
  let s = Math.round(box * 0.9);
  for (let i = 0; i < 30; i += 1) {
    ctx.font = `700 ${s}px ${FAMILY}`;
    const m = ctx.measureText(glyph);
    const w = m.width;
    const h = (m.actualBoundingBoxAscent ?? 0) + (m.actualBoundingBoxDescent ?? 0);
    if (w <= box * 0.82 && h <= box * 0.78) {
      return {
        size: s,
        ascent: m.actualBoundingBoxAscent ?? s * 0.6,
        descent: m.actualBoundingBoxDescent ?? s * 0.2,
      };
    }
    s = Math.round(s * 0.93);
  }
  return { size: s, ascent: s * 0.6, descent: s * 0.2 };
}

export function TraceBoard({
  glyph,
  onProgress,
  onDone,
}: {
  glyph: string;
  onProgress?: (ratio: number) => void;
  onDone?: () => void;
}) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [ratio, setRatio] = useState(0);
  const [finished, setFinished] = useState(false);

  const state = useRef({
    size: 0,
    font: { size: 0, ascent: 0, descent: 0 } as Fit,
    mask: null as Uint8Array | null,
    covered: null as Uint8Array | null,
    inkTotal: 0,
    coveredCount: 0,
    points: [] as { x: number; y: number }[],
    onInk: 0,
    drawing: false,
    done: false,
    frame: 0,
  });

  const paint = useCallback(() => {
    const canvas = canvasRef.current;
    const st = state.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !st.size) return;

    const { size, font } = st;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    const baseline = size / 2 + (font.ascent - font.descent) / 2;

    // the letter to follow
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `700 ${font.size}px ${FAMILY}`;
    ctx.fillStyle = INK_COLOR;
    ctx.fillText(glyph, size / 2, baseline);

    // the child's stroke
    const pts = st.points;
    if (pts.length > 1) {
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(79, 168, 138, 0.85)';
      ctx.lineWidth = Math.max(12, size * 0.13);
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i += 1) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(158, 216, 194, 0.9)';
      ctx.lineWidth = Math.max(5, size * 0.05);
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i += 1) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.stroke();

      const last = pts[pts.length - 1];
      ctx.fillStyle = '#4FA88A';
      ctx.beginPath();
      ctx.arc(last.x, last.y, Math.max(6, size * 0.035), 0, Math.PI * 2);
      ctx.fill();
    }
  }, [glyph]);

  const build = useCallback(async () => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const st = state.current;
    if (!wrap || !canvas) return;

    const size = Math.floor(Math.min(wrap.clientWidth, wrap.clientHeight));
    if (!size) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;

    const measure = canvas.getContext('2d');
    if (!measure) return;

    try {
      await document.fonts?.load(`700 100px ${FAMILY}`);
    } catch {
      // a fallback serif is still a usable outline
    }

    const font = fitFont(measure, glyph, size);

    const off = document.createElement('canvas');
    off.width = MASK;
    off.height = MASK;
    const octx = off.getContext('2d');
    if (!octx) return;
    const k = MASK / size;
    octx.fillStyle = '#000000';
    octx.fillRect(0, 0, MASK, MASK);
    octx.fillStyle = '#ffffff';
    octx.textAlign = 'center';
    octx.textBaseline = 'alphabetic';
    octx.font = `700 ${font.size * k}px ${FAMILY}`;
    octx.fillText(glyph, MASK / 2, MASK / 2 + ((font.ascent - font.descent) / 2) * k);

    const data = octx.getImageData(0, 0, MASK, MASK).data;
    const mask = new Uint8Array(MASK * MASK);
    let inkTotal = 0;
    for (let i = 0; i < mask.length; i += 1) {
      if (data[i * 4] > 90) {
        mask[i] = 1;
        inkTotal += 1;
      }
    }

    st.size = size;
    st.font = font;
    st.mask = mask;
    st.inkTotal = inkTotal;
    st.covered = new Uint8Array(MASK * MASK);
    st.coveredCount = 0;
    st.points = [];
    st.onInk = 0;
    st.done = false;
    st.drawing = false;
    setRatio(0);
    setFinished(false);
    onProgress?.(0);
    paint();
  }, [glyph, paint, onProgress]);

  useEffect(() => {
    void build();
    const wrap = wrapRef.current;
    if (!wrap || typeof ResizeObserver === 'undefined') return;
    let t = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(t);
      t = window.setTimeout(() => void build(), 180);
    });
    ro.observe(wrap);
    return () => {
      window.clearTimeout(t);
      ro.disconnect();
    };
  }, [build]);

  const evaluate = useCallback(() => {
    const st = state.current;
    if (!st.inkTotal) return;
    const coverage = Math.min(1, st.coveredCount / st.inkTotal);
    const precision = st.points.length ? st.onInk / st.points.length : 0;
    setRatio(coverage);
    onProgress?.(coverage);

    if (!st.done && coverage >= 0.78 && precision >= 0.45 && st.points.length >= 18) {
      st.done = true;
      setFinished(true);
      onDone?.();
    }
  }, [onDone, onProgress]);

  const toLocal = (e: PointerEvent | ReactPointerEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const addPoint = (x: number, y: number) => {
    const st = state.current;
    if (!st.mask || st.done) return;
    const last = st.points[st.points.length - 1];
    if (last && Math.abs(last.x - x) < 1.6 && Math.abs(last.y - y) < 1.6) return;
    st.points.push({ x, y });

    const k = MASK / st.size;
    const mx = Math.floor(x * k);
    const my = Math.floor(y * k);

    // did the finger sit on the letter?
    let onInk = false;
    for (let dy = -1; dy <= 1 && !onInk; dy += 1) {
      for (let dx = -1; dx <= 1 && !onInk; dx += 1) {
        const px = mx + dx;
        const py = my + dy;
        if (px < 0 || py < 0 || px >= MASK || py >= MASK) continue;
        if (st.mask[py * MASK + px]) onInk = true;
      }
    }
    if (onInk) st.onInk += 1;

    // mark the cells this finger pass covered
    const rc = Math.max(4, Math.round((st.size * 0.07) * k));
    for (let dy = -rc; dy <= rc; dy += 1) {
      const py = my + dy;
      if (py < 0 || py >= MASK) continue;
      for (let dx = -rc; dx <= rc; dx += 1) {
        if (dx * dx + dy * dy > rc * rc) continue;
        const px = mx + dx;
        if (px < 0 || px >= MASK) continue;
        const idx = py * MASK + px;
        if (st.mask[idx] && !st.covered![idx]) {
          st.covered![idx] = 1;
          st.coveredCount += 1;
        }
      }
    }

    if (!st.frame) {
      st.frame = window.requestAnimationFrame(() => {
        st.frame = 0;
        paint();
      });
    }
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const st = state.current;
    if (st.done) return;
    e.preventDefault();
    (e.target as HTMLCanvasElement).setPointerCapture?.(e.pointerId);
    st.drawing = true;
    const p = toLocal(e);
    addPoint(p.x, p.y);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!state.current.drawing) return;
    e.preventDefault();
    const p = toLocal(e);
    addPoint(p.x, p.y);
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!state.current.drawing) return;
    state.current.drawing = false;
    (e.target as HTMLCanvasElement).releasePointerCapture?.(e.pointerId);
    evaluate();
  };

  const reset = () => {
    const st = state.current;
    if (st.done) return;
    st.points = [];
    st.onInk = 0;
    st.covered = new Uint8Array(MASK * MASK);
    st.coveredCount = 0;
    setRatio(0);
    onProgress?.(0);
    paint();
  };

  const pct = Math.round(ratio * 100);

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div
        ref={wrapRef}
        className={`relative aspect-square w-full max-w-[340px] overflow-hidden rounded-[32px] border-4 bg-[#FFFDF7] ${
          finished ? 'border-primary' : 'border-sand'
        }`}
        style={{ touchAction: 'none' }}
      >
        <canvas
          ref={canvasRef}
          className="block h-full w-full"
          style={{ touchAction: 'none' }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onPointerLeave={onPointerUp}
        />
        {finished && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="anim-pop rounded-full bg-primary/95 px-6 py-3 font-ui text-2xl font-bold text-white shadow-soft">
              برافو!
            </div>
          </div>
        )}
      </div>

      <div className="flex w-full max-w-[340px] items-center gap-3">
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-sand">
          <div
            className="h-full rounded-full bg-primary transition-all duration-200"
            style={{ width: `${Math.max(pct, 3)}%` }}
          />
        </div>
        <button
          onClick={reset}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-card text-navy shadow-soft active:scale-95"
          aria-label="امسح وابدأ تاني"
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M4 20h16" />
            <path d="M8 16l9-9a2.5 2.5 0 013.5 3.5l-9 9H8v-3.5z" />
          </svg>
        </button>
      </div>
    </div>
  );
}
