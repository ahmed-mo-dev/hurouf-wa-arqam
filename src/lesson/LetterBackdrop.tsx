/**
 * The scene behind a lesson. Every letter gets its own soft colour field and a
 * huge, barely-there copy of itself, so a child feels a new place each time and
 * the screen is never a blank cream page. Pure CSS, no images, no extra weight.
 */

const SHAPES = [
  { size: 78, top: '14%', left: '5%' },
  { size: 46, top: '80%', left: '84%' },
  { size: 30, top: '56%', left: '90%' },
];

function hueFor(key: string): number {
  let h = 0;
  for (const ch of key) h = (h * 37 + (ch.codePointAt(0) ?? 0)) % 360;
  return h;
}

export function LetterBackdrop({ glyph, showGlyph = true }: { glyph: string; showGlyph?: boolean }) {
  const hue = hueFor(glyph);
  const second = (hue + 48) % 360;

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(115% 70% at 18% -5%, hsl(${hue} 62% 90%) 0%, transparent 62%)`,
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(95% 65% at 92% 105%, hsl(${second} 68% 91%) 0%, transparent 58%)`,
        }}
      />

      {showGlyph && (
        <span
          className="absolute select-none font-naskh font-bold leading-none"
          style={{
            fontSize: '42vmin',
            left: '1%',
            top: '9%',
            transform: 'rotate(-10deg)',
            color: 'transparent',
            WebkitTextStroke: `2px hsl(${hue} 45% 58%)`,
            opacity: 0.2,
          }}
        >
          {glyph}
        </span>
      )}

      {SHAPES.map((shape, i) => (
        <span
          key={i}
          className="absolute rounded-full"
          style={{
            width: shape.size,
            height: shape.size,
            top: shape.top,
            left: shape.left,
            background: `hsl(${(hue + i * 24) % 360} 65% 84%)`,
            opacity: 0.45,
            animation: `bob ${5 + i}s ease-in-out ${i * 0.7}s infinite`,
          }}
        />
      ))}
    </div>
  );
}
