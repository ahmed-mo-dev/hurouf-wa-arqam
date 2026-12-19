/**
 * One word per letter, the way a child meets it first: ألف أرنب.
 *
 * The word starts with the letter in its initial form, it is a thing an
 * Egyptian four to six year old already knows, and it is written with its
 * harakat so a beginner can read it without guessing.
 *
 * The pictures are Twemoji SVGs (CC-BY 4.0) bundled into the app: one flat set
 * drawn by one hand, about 2 KB each, so all 28 together weigh less than a
 * single photo and the app never fetches an image at runtime.
 *
 * The voice is named after the picture it belongs to. `rabbit.svg` and
 * `rabbit.mp3` are the same word, so a clip and its picture cannot drift apart;
 * the clip lives in `public/audio/words/` and is fetched only when the child
 * taps, never up front.
 */
import apple from '@/assets/words/apple.svg';
import banana from '@/assets/words/banana.svg';
import bee from '@/assets/words/bee.svg';
import book from '@/assets/words/book.svg';
import camel from '@/assets/words/camel.svg';
import chick from '@/assets/words/chick.svg';
import cloud from '@/assets/words/cloud.svg';
import corn from '@/assets/words/corn.svg';
import duck from '@/assets/words/duck.svg';
import elephant from '@/assets/words/elephant.svg';
import envelope from '@/assets/words/envelope.svg';
import feather from '@/assets/words/feather.svg';
import fish from '@/assets/words/fish.svg';
import fox from '@/assets/words/fox.svg';
import frog from '@/assets/words/frog.svg';
import gift from '@/assets/words/gift.svg';
import giraffe from '@/assets/words/giraffe.svg';
import grapes from '@/assets/words/grapes.svg';
import hand from '@/assets/words/hand.svg';
import hen from '@/assets/words/hen.svg';
import horse from '@/assets/words/horse.svg';
import lemon from '@/assets/words/lemon.svg';
import moon from '@/assets/words/moon.svg';
import plane from '@/assets/words/plane.svg';
import rabbit from '@/assets/words/rabbit.svg';
import rose from '@/assets/words/rose.svg';
import sheep from '@/assets/words/sheep.svg';
import sun from '@/assets/words/sun.svg';

export interface LetterWord {
  /** the letter the word hangs on */
  letter: string;
  /** plain word, for a label or a screen reader */
  word: string;
  /** the word as the child reads it, with harakat */
  vocalized: string;
  /** the picture's own file name, which is also the name of its voice clip */
  slug: string;
  art: string;
  audioUrl: string;
}

/** The picture each word hangs on, keyed by the picture's file name. */
const ART: Record<string, string> = {
  apple: apple,
  banana: banana,
  bee: bee,
  book: book,
  camel: camel,
  chick: chick,
  cloud: cloud,
  corn: corn,
  duck: duck,
  elephant: elephant,
  envelope: envelope,
  feather: feather,
  fish: fish,
  fox: fox,
  frog: frog,
  gift: gift,
  giraffe: giraffe,
  grapes: grapes,
  hand: hand,
  hen: hen,
  horse: horse,
  lemon: lemon,
  moon: moon,
  plane: plane,
  rabbit: rabbit,
  rose: rose,
  sheep: sheep,
  sun: sun,
};

const W = (
  letter: string,
  word: string,
  vocalized: string,
  slug: string,
): LetterWord => ({
  letter,
  word,
  vocalized,
  slug,
  art: ART[slug],
  audioUrl: `/audio/words/${slug}.mp3`,
});

export const LETTER_WORDS: Record<string, LetterWord> = {
  ا: W('ا', 'أرنب', 'أَرْنَب', 'rabbit'),
  أ: W('أ', 'أرنب', 'أَرْنَب', 'rabbit'),
  ب: W('ب', 'بطة', 'بَطَّة', 'duck'),
  ت: W('ت', 'تفاحة', 'تُفَّاحَة', 'apple'),
  ث: W('ث', 'ثعلب', 'ثَعْلَب', 'fox'),
  ج: W('ج', 'جمل', 'جَمَل', 'camel'),
  ح: W('ح', 'حصان', 'حِصَان', 'horse'),
  خ: W('خ', 'خروف', 'خَرُوف', 'sheep'),
  د: W('د', 'دجاجة', 'دَجَاجَة', 'hen'),
  ذ: W('ذ', 'ذرة', 'ذُرَة', 'corn'),
  ر: W('ر', 'ريشة', 'رِيشَة', 'feather'),
  ز: W('ز', 'زرافة', 'زَرَافَة', 'giraffe'),
  س: W('س', 'سمكة', 'سَمَكَة', 'fish'),
  ش: W('ش', 'شمس', 'شَمْس', 'sun'),
  ص: W('ص', 'صوص', 'صُوص', 'chick'),
  ض: W('ض', 'ضفدع', 'ضِفْدَع', 'frog'),
  ط: W('ط', 'طيارة', 'طَيَّارَة', 'plane'),
  ظ: W('ظ', 'ظرف', 'ظَرْف', 'envelope'),
  ع: W('ع', 'عنب', 'عِنَب', 'grapes'),
  غ: W('غ', 'غيمة', 'غَيْمَة', 'cloud'),
  ف: W('ف', 'فيل', 'فِيل', 'elephant'),
  ق: W('ق', 'قمر', 'قَمَر', 'moon'),
  ك: W('ك', 'كتاب', 'كِتَاب', 'book'),
  ل: W('ل', 'ليمون', 'لَيْمُون', 'lemon'),
  م: W('م', 'موز', 'مَوْز', 'banana'),
  ن: W('ن', 'نحلة', 'نَحْلَة', 'bee'),
  ه: W('ه', 'هدية', 'هَدِيَّة', 'gift'),
  و: W('و', 'وردة', 'وَرْدَة', 'rose'),
  ي: W('ي', 'يد', 'يَد', 'hand'),
};

/** The letter's name, the way a teacher says it: "حرف الباء", not "حرف ب". */
export const LETTER_NAMES: Record<string, string> = {

  ا: 'الألف', أ: 'الألف', ب: 'الباء', ت: 'التاء', ث: 'الثاء', ج: 'الجيم',
  ح: 'الحاء', خ: 'الخاء', د: 'الدال', ذ: 'الذال', ر: 'الراء', ز: 'الزاي',
  س: 'السين', ش: 'الشين', ص: 'الصاد', ض: 'الضاد', ط: 'الطاء', ظ: 'الظاء',
  ع: 'العين', غ: 'الغين', ف: 'الفاء', ق: 'القاف', ك: 'الكاف', ل: 'اللام',
  م: 'الميم', ن: 'النون', ه: 'الهاء', و: 'الواو', ي: 'الياء',
};

/**
 * The letter's own clip, named by its place in the lesson: /audio/letters/01.mp3
 * is الألف and /audio/letters/28.mp3 is الياء. A row's `audio_url` in the
 * database still wins when it is set, so a clip he dislikes can be swapped by
 * pasting a URL, without a rebuild.
 */
export const LETTER_AUDIO: Record<string, string> = {
  ا: '/audio/letters/01.mp3',
  أ: '/audio/letters/01.mp3',
  ب: '/audio/letters/02.mp3',
  ت: '/audio/letters/03.mp3',
  ث: '/audio/letters/04.mp3',
  ج: '/audio/letters/05.mp3',
  ح: '/audio/letters/06.mp3',
  خ: '/audio/letters/07.mp3',
  د: '/audio/letters/08.mp3',
  ذ: '/audio/letters/09.mp3',
  ر: '/audio/letters/10.mp3',
  ز: '/audio/letters/11.mp3',
  س: '/audio/letters/12.mp3',
  ش: '/audio/letters/13.mp3',
  ص: '/audio/letters/14.mp3',
  ض: '/audio/letters/15.mp3',
  ط: '/audio/letters/16.mp3',
  ظ: '/audio/letters/17.mp3',
  ع: '/audio/letters/18.mp3',
  غ: '/audio/letters/19.mp3',
  ف: '/audio/letters/20.mp3',
  ق: '/audio/letters/21.mp3',
  ك: '/audio/letters/22.mp3',
  ل: '/audio/letters/23.mp3',
  م: '/audio/letters/24.mp3',
  ن: '/audio/letters/25.mp3',
  ه: '/audio/letters/26.mp3',
  و: '/audio/letters/27.mp3',
  ي: '/audio/letters/28.mp3',
};

export function letterAudio(key: string | null | undefined): string | null {
  if (!key) return null;
  return LETTER_AUDIO[key.trim()] ?? null;
}

export function letterName(key: string | null | undefined): string {
  if (!key) return '';
  return LETTER_NAMES[key.trim()] ?? key.trim();
}

export function wordFor(key: string | null | undefined): LetterWord | null {
  if (!key) return null;
  return LETTER_WORDS[key.trim()] ?? null;
}

const HARAKA = /[\u064B-\u0652\u0670]/;

/** Split the vocalized word into the first letter (with its haraka) and the
 * rest, so the letter the lesson is about can be coloured inside the word. */
export function splitFirstLetter(vocalized: string): { head: string; rest: string } {
  const chars = [...vocalized];
  if (chars.length === 0) return { head: '', rest: '' };
  let end = 1;
  while (end < chars.length && HARAKA.test(chars[end])) end += 1;
  return { head: chars.slice(0, end).join(''), rest: chars.slice(end).join('') };
}
