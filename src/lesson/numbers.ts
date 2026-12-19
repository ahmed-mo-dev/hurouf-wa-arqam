/**
 * The number clips, named by the digit they belong to: /audio/numbers/1.mp3.
 *
 * The app's numbers are the ten digits ١ to ١٠. Their voice is read by
 * convention, so the clips drop into public/audio/numbers/ and nothing else
 * changes. Until a file exists the screen simply stays quiet and keeps its
 * speaker button.
 */
const DIGITS: Record<string, string> = {
  '١': '1',
  '٢': '2',
  '٣': '3',
  '٤': '4',
  '٥': '5',
  '٦': '6',
  '٧': '7',
  '٨': '8',
  '٩': '9',
  '١٠': '10',
  '0': '0',
  '1': '1',
  '2': '2',
  '3': '3',
  '4': '4',
  '5': '5',
  '6': '6',
  '7': '7',
  '8': '8',
  '9': '9',
  '10': '10',
};

export function numberAudio(digit: string | null | undefined): string | null {
  const raw = (digit ?? '').trim();
  const ascii = DIGITS[raw] ?? DIGITS[raw.slice(0, 1)];
  if (!ascii) return null;
  return `/audio/numbers/${ascii}.mp3`;
}
