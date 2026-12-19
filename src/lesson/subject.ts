import { getContent, listAllContent } from '@/lib/db';
import { letterAudio, wordFor, type LetterWord } from '@/lesson/words';
import { baseLetter } from '@/learning/SubjectItems';
import type { Content, LetterForm } from '@/lib/types';

/**
 * The lesson works on an "item", not on a letter row.
 *
 * An item is one thing a child learns: a letter today, a number today, and a
 * word, a sum or a short surah later. Everything the lesson flow needs is on the
 * item — the big glyph, its optional forms, the audio that belongs to it, the
 * siblings it can be confused with, and what comes next. Adding a new subject
 * means teaching `loadLessonItem` about a new content kind; the steps, the
 * mascot, the tracing board and the reward do not change.
 */

export type LessonStep = 'meet' | 'word' | 'hear' | 'find' | 'forms' | 'trace' | 'reward';

export interface LessonForm {
  form: LetterForm;
  glyph: string;
  id: string;
}

export interface LessonSibling {
  key: string;
  glyph: string;
  forms: Partial<Record<LetterForm, string>>;
  id: string;
}

export interface LessonItem {
  subject: 'letters' | 'numbers';
  /** the row progress is saved against */
  id: string;
  /** the letter or digit itself */
  key: string;
  /** what the child sees, big */
  glyph: string;
  audioUrl: string | null;
  forms: LessonForm[];
  /** the word and picture the letter is taught through, when there is one */
  word: LetterWord | null;
  siblings: LessonSibling[];
  nextId: string | null;
}

const FORM_ORDER: LetterForm[] = ['isolated', 'initial', 'medial', 'final'];

/**
 * Some rows keep the plain letter in `letter` and the joined glyph in `title`,
 * others the other way round, so the glyph is whichever field is not just the
 * bare letter.
 */
function glyphFor(row: Content, base: string): string {
  const letter = (row.letter ?? '').trim();
  const title = (row.title ?? '').trim();
  if (letter && baseLetter(letter) === base && letter !== base) return letter;
  if (title && baseLetter(title) === base && title !== base) return title;
  return letter || title || base;
}

function keyOf(row: Content): string {
  return row.kind === 'number'
    ? (row.letter ?? row.title ?? row.id).trim()
    : baseLetter(row.title) || baseLetter(row.letter) || row.id;
}

/** Letters that look alike, so "find it" is a real question for a 4-year-old. */
const LOOKALIKE: Record<string, string[]> = {
  ا: ['ل', 'أ'],
  ب: ['ت', 'ث', 'ن'],
  ت: ['ب', 'ث', 'ن'],
  ث: ['ت', 'ب', 'ن'],
  ج: ['ح', 'خ'],
  ح: ['ج', 'خ'],
  خ: ['ح', 'ج'],
  د: ['ذ', 'ر'],
  ذ: ['د', 'ر', 'ز'],
  ر: ['ز', 'د'],
  ز: ['ر', 'ذ'],
  س: ['ش', 'ص'],
  ش: ['س', 'ص'],
  ص: ['ض', 'س'],
  ض: ['ص', 'د'],
  ط: ['ظ', 'ص'],
  ظ: ['ط', 'ض'],
  ع: ['غ', 'ح'],
  غ: ['ع', 'ف'],
  ف: ['ق', 'غ'],
  ق: ['ف', 'ن'],
  ك: ['ل', 'ق'],
  ل: ['ك', 'ا'],
  م: ['و', 'ه'],
  ن: ['ب', 'ت'],
  ه: ['م', 'ة'],
  و: ['م', 'ر'],
  ي: ['ب', 'ن'],
};

function groupRows(rows: Content[]): Map<string, Content[]> {
  const groups = new Map<string, Content[]>();
  for (const row of rows) {
    const key = keyOf(row);
    const list = groups.get(key) ?? [];
    list.push(row);
    groups.set(key, list);
  }
  return groups;
}

function toSibling(key: string, rows: Content[]): LessonSibling {
  const sorted = [...rows].sort((a, b) => a.sort_order - b.sort_order);
  const forms: Partial<Record<LetterForm, string>> = {};
  for (const row of sorted) {
    const form = row.letter_form ?? 'isolated';
    const glyph = glyphFor(row, key);
    // prefer a row that actually carries the joined glyph
    if (!forms[form] || forms[form] === key) forms[form] = glyph;
  }
  const isolated =
    sorted.find((r) => r.letter_form === 'isolated') ??
    sorted.find((r) => (r.letter ?? r.title ?? '') === key) ??
    sorted[0];
  return {
    key,
    glyph: forms.isolated ?? key,
    forms,
    id: isolated.id,
  };
}

export async function loadLessonItem(contentId: string): Promise<LessonItem | null> {
  const row = await getContent(contentId);
  if (!row) return null;

  const all = await listAllContent();
  const kind = row.kind === 'number' ? 'number' : 'letter';
  const subject: LessonItem['subject'] = kind === 'number' ? 'numbers' : 'letters';

  const rows = all.filter((r) => r.kind === kind);
  const groups = groupRows(rows);

  const siblings: LessonSibling[] = [...groups.entries()]
    .map(([key, list]) => toSibling(key, list))
    .sort((a, b) => {
      const ao = Math.min(...(groups.get(a.key) ?? []).map((r) => r.sort_order));
      const bo = Math.min(...(groups.get(b.key) ?? []).map((r) => r.sort_order));
      return ao - bo;
    });

  const key = keyOf(row);
  const mine = siblings.find((s) => s.key === key);
  if (!mine) return null;

  const myRows = [...(groups.get(key) ?? [])].sort((a, b) => a.sort_order - b.sort_order);
  const forms: LessonForm[] = FORM_ORDER.filter((f) => Boolean(mine.forms[f])).map((f) => ({
    form: f,
    glyph: mine.forms[f] as string,
    id: (myRows.find((r) => (r.letter_form ?? 'isolated') === f) ?? myRows[0]).id,
  }));

  const index = siblings.findIndex((s) => s.key === key);
  const next = index >= 0 && index < siblings.length - 1 ? siblings[index + 1] : null;

  const isolatedRow = myRows.find((r) => (r.letter_form ?? 'isolated') === 'isolated') ?? myRows[0];

  return {
    subject,
    id: isolatedRow.id,
    key,
    glyph: mine.glyph,
    // The database wins; a letter with no row URL still speaks from the clips
    // shipped in public/audio/letters.
    audioUrl:
      isolatedRow.audio_url ?? row.audio_url ?? (subject === 'letters' ? letterAudio(key) : null),
    forms,
    word: subject === 'letters' ? wordFor(key) : null,
    siblings,
    nextId: next ? next.id : null,
  };
}

/** The steps this item actually supports: numbers have no positional forms. */
export function stepsFor(item: LessonItem): LessonStep[] {
  // A letter is never met alone: right after it, the child sees a word that
  // starts with it and a picture of that word, the way ألف أرنب teaches.
  const steps: LessonStep[] = ['meet'];
  if (item.word) steps.push('word');
  steps.push('hear', 'find');
  // Letters like ا and ر look the same in every position, so the forms step
  // would teach nothing; it only appears when at least three shapes differ.
  const distinct = new Set(item.forms.map((f) => f.glyph)).size;
  if (item.forms.length > 1 && distinct >= 3) steps.push('forms');
  steps.push('trace', 'reward');
  return steps;
}

export function shuffle<T>(list: T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Two letters that a child could genuinely mix up with the target. */
export function pickLookalikes(item: LessonItem, count: number): LessonSibling[] {
  const pool = item.siblings.filter((s) => s.key !== item.key);
  const picked: LessonSibling[] = [];

  for (const key of LOOKALIKE[item.key] ?? []) {
    const hit = pool.find((s) => s.key === key);
    if (hit && !picked.includes(hit)) picked.push(hit);
    if (picked.length >= count) break;
  }

  const rest = shuffle(pool.filter((s) => !picked.includes(s)));
  while (picked.length < count && rest.length) {
    const next = rest.shift();
    if (next) picked.push(next);
  }
  return picked;
}

/** Options for "which one is this letter in the middle of a word?" */
export function pickFormOptions(item: LessonItem, form: LetterForm, count: number) {
  const correct = item.forms.find((f) => f.form === form);
  if (!correct) return [];
  const others = shuffle(
    item.siblings.filter((s) => s.key !== item.key && s.forms[form] && s.forms[form] !== s.key),
  )
    .slice(0, count)
    .map((s) => ({ glyph: s.forms[form] as string, correct: false }));

  return shuffle([{ glyph: correct.glyph, correct: true }, ...others]);
}
