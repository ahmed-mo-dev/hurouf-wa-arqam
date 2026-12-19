import type { CSSProperties } from 'react';

export type Mood = 'idle' | 'happy' | 'sad' | 'cheer' | 'talk';

/**
 * بندق — the guide character. Hand-drawn SVG so it costs a few hundred bytes,
 * scales to any phone and never blocks on a download. Moods are CSS classes,
 * so a reaction costs no React re-render of the artwork.
 */
export function Mascot({
  mood = 'idle',
  size = 96,
  className = '',
  style,
}: {
  mood?: Mood;
  size?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const happy = mood === 'happy' || mood === 'cheer';
  const talking = mood === 'talk';

  return (
    <svg
      viewBox="0 0 140 150"
      width={size}
      height={(size * 150) / 140}
      className={`mascot mascot--${mood} ${className}`}
      style={style}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id="mascot-fur" cx="38%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#FFFDF7" />
          <stop offset="100%" stopColor="#F4E7CE" />
        </radialGradient>
      </defs>

      {/* tail */}
      <path
        d="M104 128 q26 2 24 -20 q-2 -15 -16 -13"
        fill="none"
        stroke="#1F2A44"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M104 128 q26 2 24 -20 q-2 -15 -16 -13"
        fill="none"
        stroke="#F4E7CE"
        strokeWidth="3.5"
        strokeLinecap="round"
      />

      {/* body */}
      <ellipse cx="70" cy="118" rx="33" ry="22" fill="url(#mascot-fur)" stroke="#1F2A44" strokeWidth="3.5" />

      {/* scarf */}
      <path d="M42 104 q28 14 56 0 l0 11 q-28 13 -56 0 z" fill="#9ED8C2" stroke="#1F2A44" strokeWidth="3" strokeLinejoin="round" />
      <path d="M98 112 l10 16 l-12 2 z" fill="#4FA88A" stroke="#1F2A44" strokeWidth="2.5" strokeLinejoin="round" />

      {/* ears */}
      <path d="M46 40 L36 14 L62 26 Z" fill="url(#mascot-fur)" stroke="#1F2A44" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M94 40 L104 14 L78 26 Z" fill="url(#mascot-fur)" stroke="#1F2A44" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M49 36 L44 22 L58 29 Z" fill="#E39B5C" opacity="0.55" />
      <path d="M91 36 L96 22 L82 29 Z" fill="#E39B5C" opacity="0.55" />

      {/* head */}
      <circle cx="70" cy="62" r="35" fill="url(#mascot-fur)" stroke="#1F2A44" strokeWidth="3.5" />

      {/* cheeks */}
      <ellipse cx="43" cy="74" rx="8" ry="5" fill="#E39B5C" opacity="0.32" />
      <ellipse cx="97" cy="74" rx="8" ry="5" fill="#E39B5C" opacity="0.32" />

      {/* whiskers */}
      <g stroke="#1F2A44" strokeWidth="2" strokeLinecap="round" opacity="0.4">
        <path d="M36 64 l-11 -3" />
        <path d="M36 70 l-11 3" />
        <path d="M104 64 l11 -3" />
        <path d="M104 70 l11 3" />
      </g>

      {/* eyes */}
      {happy ? (
        <g fill="none" stroke="#1F2A44" strokeWidth="4" strokeLinecap="round">
          <path d="M50 64 q7 -10 14 0" />
          <path d="M76 64 q7 -10 14 0" />
        </g>
      ) : (
        <g className="mascot__eyes">
          <ellipse cx="57" cy="62" rx="5.5" ry="7" fill="#1F2A44" />
          <ellipse cx="83" cy="62" rx="5.5" ry="7" fill="#1F2A44" />
          <circle cx="55" cy="59.5" r="2" fill="#FFFDF7" />
          <circle cx="81" cy="59.5" r="2" fill="#FFFDF7" />
        </g>
      )}

      {/* nose */}
      <path d="M66.5 68 l7 0 l-3.5 5 z" fill="#E39B5C" stroke="#C47F42" strokeWidth="1.2" strokeLinejoin="round" />

      {/* mouth */}
      {talking ? (
        <ellipse className="mascot__mouth-talk" cx="70" cy="80" rx="5.5" ry="4" fill="#1F2A44" />
      ) : mood === 'sad' ? (
        <path d="M62 84 q8 -7 16 0" fill="none" stroke="#1F2A44" strokeWidth="3" strokeLinecap="round" />
      ) : happy ? (
        <path d="M60 76 q10 13 20 0 z" fill="#1F2A44" />
      ) : (
        <path d="M63 78 q7 7 14 0" fill="none" stroke="#1F2A44" strokeWidth="3" strokeLinecap="round" />
      )}
    </svg>
  );
}
