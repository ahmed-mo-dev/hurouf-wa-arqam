import { ArrowRight, Check, Lock, Star } from 'lucide-react';
import { Mascot } from '@/lesson/Mascot';
import { ar } from '@/i18n/ar';

export interface MapStop {
  key: string;
  label: string;
  contentId: string;
  contentIds: string[];
  done: boolean;
  stars: number;
  locked?: boolean;
}

const ROW_H = 118;
const STOP = 88;

/** Column for stop `i` in a snake path: rows alternate right-to-left then
 * left-to-right. In RTL layout grid column 1 is the rightmost, so the path
 * starts at the top-right, the way an Arabic reader starts a page. */
function colOf(i: number) {
  const row = Math.floor(i / 2);
  const onRight = row % 2 === 0 ? i % 2 === 0 : i % 2 === 1;
  return onRight ? 1 : 2;
}

function xOf(i: number) {
  return colOf(i) === 1 ? 75 : 25;
}

function buildPath(points: { x: number; y: number }[]) {
  if (points.length === 0) return '';
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i += 1) {
    const prev = points[i - 1];
    const p = points[i];
    d += ` Q ${p.x} ${prev.y} ${p.x} ${p.y}`;
  }
  return d;
}

export function LetterMap({
  stops,
  coming = [],
  title,
  onPick,
  onBack,
}: {
  stops: MapStop[];
  coming?: string[];
  title: string;
  onPick: (stop: MapStop) => void;
  onBack: () => void;
}) {
  const cleared = stops.filter((s) => s.done).length;
  const currentIndex = stops.findIndex((s) => !s.done);
  // The road does not stop at the last letter: what comes after it is shown
  // further along the same path, visibly not open yet.
  const all: MapStop[] = [
    ...stops,
    ...coming.map((label, i) => ({
      key: 'coming-' + i,
      label,
      contentId: '',
      contentIds: [],
      done: false,
      stars: 0,
      locked: true,
    })),
  ];
  const rows = Math.ceil(all.length / 2);
  const height = Math.max(rows, 1) * ROW_H;
  const points = all.map((_, i) => ({ x: xOf(i), y: Math.floor(i / 2) * ROW_H + STOP / 2 + 15 }));
  const lastCleared = cleared - 1;
  const solid = lastCleared >= 0 ? buildPath(points.slice(0, lastCleared + 1)) : '';
  const pct = stops.length ? Math.round((cleared / stops.length) * 100) : 0;

  return (
    <div dir="rtl" className="min-h-screen bg-cream px-5 pb-16 pt-6">
      <div className="mb-4 flex items-center justify-between">
        <button
          onClick={onBack}
          aria-label={ar.back}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-card shadow-soft transition active:scale-95"
        >
          <ArrowRight className="h-7 w-7 text-navy" />
        </button>
        <div className="text-left">
          <p className="font-ui text-xl font-bold text-navy">{title}</p>
          <p className="font-ui text-sm font-bold text-muted">
            خلّصت {cleared} من {stops.length}
          </p>
        </div>
      </div>

      <div className="mb-8 h-3 w-full overflow-hidden rounded-full bg-card">
        <div
          className="h-full rounded-full bg-primary transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="relative mx-auto max-w-md" style={{ height }}>
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox={`0 0 100 ${height}`}
          preserveAspectRatio="none"
          aria-hidden
        >
          <path
            d={buildPath(points)}
            fill="none"
            stroke="#E3DCCB"
            strokeWidth={6}
            strokeLinecap="round"
            strokeDasharray="10 14"
            vectorEffect="non-scaling-stroke"
          />
          {solid && (
            <path
              d={solid}
              fill="none"
              stroke="#4F9D76"
              strokeWidth={6}
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          )}
        </svg>

        <div
          className="relative grid h-full"
          style={{ gridTemplateColumns: '1fr 1fr', gridAutoRows: `${ROW_H}px` }}
        >
          {all.map((stop, i) => {
            const isCurrent = i === currentIndex;
            if (stop.locked) {
              return (
                <div
                  key={stop.key}
                  className="flex flex-col items-center justify-center gap-1"
                  style={{ gridRow: Math.floor(i / 2) + 1, gridColumn: colOf(i) }}
                >
                  <div
                    className="flex flex-col items-center justify-center rounded-full border-2 border-dashed border-muted/40 bg-cream/60 text-muted"
                    style={{ width: STOP, height: STOP }}
                  >
                    <Lock className="h-7 w-7" />
                    <span className="mt-0.5 font-ui text-[11px] font-bold">{ar.comingSoon}</span>
                  </div>
                  <span className="font-ui text-[11px] font-bold text-muted">{stop.label}</span>
                </div>
              );
            }
            return (
              <div
                key={stop.key}
                className="flex items-center justify-center"
                style={{ gridRow: Math.floor(i / 2) + 1, gridColumn: colOf(i) }}
              >
                <button
                  onClick={() => onPick(stop)}
                  aria-label={stop.label}
                  className={`relative flex flex-col items-center justify-center rounded-full shadow-soft transition active:scale-95 ${
                    stop.done
                      ? 'bg-primary text-white'
                      : isCurrent
                        ? 'bg-card text-navy ring-4 ring-primary/35'
                        : 'bg-card/80 text-navy/70'
                  }`}
                  style={{ width: STOP, height: STOP }}
                >
                  {/* A letter or a digit is one wide glyph; a haraka name is a
                      whole word, so it needs to shrink to stay inside the stop. */}
                  <span
                    className={`font-naskh font-bold leading-tight ${
                      stop.label.length > 2 ? 'px-1 text-xl' : stop.label.length > 1 ? 'text-3xl' : 'text-4xl leading-none'
                    }`}
                  >
                    {stop.label}
                  </span>
                  {stop.done && stop.stars > 0 && (
                    <span className="absolute -bottom-1 flex items-center gap-0.5 rounded-full bg-card px-1.5 py-0.5 font-ui text-[11px] font-bold text-navy shadow-soft">
                      <Star className="h-3 w-3 text-orange" />
                      {stop.stars}
                    </span>
                  )}
                  {stop.done && (
                    <span className="absolute -top-1 -left-1 flex h-6 w-6 items-center justify-center rounded-full bg-navy text-white shadow-soft">
                      <Check className="h-4 w-4" />
                    </span>
                  )}
                  {isCurrent && (
                    <>
                      <span className="absolute -top-7 left-1/2 -translate-x-1/2">
                        <Mascot size={40} />
                      </span>
                      <span className="absolute -bottom-6 whitespace-nowrap rounded-full bg-primary px-2 py-0.5 font-ui text-[11px] font-bold text-white shadow-soft">
                        {ar.playNow}
                      </span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
