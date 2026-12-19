/**
 * The حركات path: the small marks that ride on a letter and change what it says.
 *
 * A child who knows the 28 letters can already read ب as "باء"; the haraka is
 * what turns that letter into a sound he can put in a word (بَ / بِ / بُ). So a
 * haraka is never taught alone: it is always shown sitting on a letter, and the
 * lesson's job is to make him hear the difference and then put the mark on
 * other letters himself.
 *
 * The audio is empty until it is recorded, and the lesson works without it: the
 * hear step falls back to the same "قول معايا" pill the letter lesson uses.
 * When the clips exist, filling `audioUrl` and `soundUrls` is the whole change.
 */
export interface Haraka {
  key: string;
  /** the name a teacher says: الفتحة */
  name: string;
  /** the mark on its own: a fatha */
  mark: string;
  /** the letter it is first taught on */
  carrier: string;
  /** a word an Egyptian child already knows, which shows the mark at work */
  example: string;
  /** letters the child puts the mark on himself */
  carriers: string[];
  /** the two marks the find step must not accept */
  others: string[];
  /** the three-part clip: sound, name, example */
  audioUrl: string | null;
  /** one short clip per carrier letter, for the tap that puts the mark on */
  soundUrls: Record<string, string> | null;
}

/** A mark standing alone sits on a dotted circle, the way a haraka chart shows it. */
export const DOTTED = '\u25CC';

export const HARAKAT: Haraka[] = [
  {
    key: 'fatha',
    name: 'الفتحة',
    mark: '\u064E',
    carrier: 'ب',
    example: 'بابا',
    carriers: ['ت', 'س', 'م'],
    others: ['\u0650', '\u064F'],
    audioUrl: null,
    soundUrls: null,
  },
  {
    key: 'kasra',
    name: 'الكسرة',
    mark: '\u0650',
    carrier: 'ب',
    example: 'بِنت',
    carriers: ['ت', 'س', 'م'],
    others: ['\u064E', '\u064F'],
    audioUrl: null,
    soundUrls: null,
  },
  {
    key: 'damma',
    name: 'الضمة',
    mark: '\u064F',
    carrier: 'ب',
    example: 'بُومة',
    carriers: ['ت', 'س', 'م'],
    others: ['\u064E', '\u0650'],
    audioUrl: null,
    soundUrls: null,
  },
  {
    key: 'sukun',
    name: 'السكون',
    mark: '\u0652',
    carrier: 'ب',
    example: 'شَمْس',
    carriers: ['ت', 'س', 'م'],
    others: ['\u064E', '\u0650'],
    audioUrl: null,
    soundUrls: null,
  },
];

export function harakaFor(key: string | null | undefined): Haraka | null {
  if (!key) return null;
  return HARAKAT.find((h) => h.key === key.trim()) ?? null;
}

/** A letter wearing a mark: ب + َ = بَ */
export function wearing(letter: string, mark: string): string {
  return letter + mark;
}
