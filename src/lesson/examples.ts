/**
 * The same letter in three places in a word: first, in the middle, last.
 *
 * A child who knows ب by itself still has to learn that it changes shape and
 * keeps its sound wherever it sits. So each letter gets a word per position,
 * each with a picture, and the letter inside the word is the one coloured, so
 * his eye lands on it wherever it is.
 *
 * Three letters, ث ذ ظ, have no word an Egyptian four year old knows that ends
 * in them, so they carry two positions and the screen says so in words rather
 * than showing a picture that means nothing.
 *
 * The picture names the clip: `house.svg` and `house.mp3` are the same word, so
 * a voice and its picture can never drift apart. Clips live in
 * public/audio/examples/ and are read by convention; until a file exists the
 * card simply stays quiet and keeps its tap.
 */
import rabbit from '@/assets/examples/rabbit.svg';
import mouse from '@/assets/examples/mouse.svg';
import man from '@/assets/examples/man.svg';
import house from '@/assets/examples/house.svg';
import bread from '@/assets/examples/bread.svg';
import dog from '@/assets/examples/dog.svg';
import apple from '@/assets/examples/apple.svg';
import chick from '@/assets/examples/chick.svg';
import girl from '@/assets/examples/girl.svg';
import fox from '@/assets/examples/fox.svg';
import sofa from '@/assets/examples/sofa.svg';
import camel from '@/assets/examples/camel.svg';
import hen from '@/assets/examples/hen.svg';
import tower from '@/assets/examples/tower.svg';
import bag from '@/assets/examples/bag.svg';
import cloud from '@/assets/examples/cloud.svg';
import salt from '@/assets/examples/salt.svg';
import sheep from '@/assets/examples/sheep.svg';
import palm from '@/assets/examples/palm.svg';
import watermelon from '@/assets/examples/watermelon.svg';
import bear from '@/assets/examples/bear.svg';
import city from '@/assets/examples/city.svg';
import monkey from '@/assets/examples/monkey.svg';
import corn from '@/assets/examples/corn.svg';
import shoe from '@/assets/examples/shoe.svg';
import feather from '@/assets/examples/feather.svg';
import giraffe from '@/assets/examples/giraffe.svg';
import carrot from '@/assets/examples/carrot.svg';
import flower from '@/assets/examples/flower.svg';
import farm from '@/assets/examples/farm.svg';
import rice from '@/assets/examples/rice.svg';
import clock from '@/assets/examples/clock.svg';
import ruler from '@/assets/examples/ruler.svg';
import sun from '@/assets/examples/sun.svg';
import tree from '@/assets/examples/tree.svg';
import peach from '@/assets/examples/peach.svg';
import nest from '@/assets/examples/nest.svg';
import rocket from '@/assets/examples/rocket.svg';
import bird from '@/assets/examples/bird.svg';
import scissors from '@/assets/examples/scissors.svg';
import frog from '@/assets/examples/frog.svg';
import egg from '@/assets/examples/egg.svg';
import globe from '@/assets/examples/globe.svg';
import plane from '@/assets/examples/plane.svg';
import duck from '@/assets/examples/duck.svg';
import cat from '@/assets/examples/cat.svg';
import envelope from '@/assets/examples/envelope.svg';
import umbrella from '@/assets/examples/umbrella.svg';
import car from '@/assets/examples/car.svg';
import teddy from '@/assets/examples/teddy.svg';
import square from '@/assets/examples/square.svg';
import deer from '@/assets/examples/deer.svg';
import parrot from '@/assets/examples/parrot.svg';
import brain from '@/assets/examples/brain.svg';
import strawberry from '@/assets/examples/strawberry.svg';
import bat from '@/assets/examples/bat.svg';
import yarn from '@/assets/examples/yarn.svg';
import moon from '@/assets/examples/moon.svg';
import cow from '@/assets/examples/cow.svg';
import plate from '@/assets/examples/plate.svg';
import book from '@/assets/examples/book.svg';
import fish from '@/assets/examples/fish.svg';
import rooster from '@/assets/examples/rooster.svg';
import lemon from '@/assets/examples/lemon.svg';
import pencil from '@/assets/examples/pencil.svg';
import elephant from '@/assets/examples/elephant.svg';
import banana from '@/assets/examples/banana.svg';
import crocodile from '@/assets/examples/crocodile.svg';
import mouth from '@/assets/examples/mouth.svg';
import bee from '@/assets/examples/bee.svg';
import grapes from '@/assets/examples/grapes.svg';
import horse from '@/assets/examples/horse.svg';
import gift from '@/assets/examples/gift.svg';
import river from '@/assets/examples/river.svg';
import face from '@/assets/examples/face.svg';
import rose from '@/assets/examples/rose.svg';
import whale from '@/assets/examples/whale.svg';
import bucket from '@/assets/examples/bucket.svg';
import hand from '@/assets/examples/hand.svg';
import thread from '@/assets/examples/thread.svg';
import chair from '@/assets/examples/chair.svg';

export type Position = 'first' | 'middle' | 'last';

export interface Example {
  position: Position;
  /** the way the app says it: في الأول */
  label: string;
  word: string;
  /** the word with harakat, so the letter can be found and coloured */
  vocalized: string;
  /** which letter of the word carries the taught letter, counting from zero */
  index: number;
  /** the picture's file name, which is also the name of its clip */
  slug: string;
  art: string;
  audioUrl: string;
}

const E = (
  position: Position,
  label: string,
  word: string,
  vocalized: string,
  index: number,
  slug: string,
  art: string,
): Example => ({
  position,
  label,
  word,
  vocalized,
  index,
  slug,
  art,
  audioUrl: `/audio/examples/${slug}.mp3`,
});

/** The letters with no end position: no word a child knows ends in them. */
export const NO_END_POSITION = new Set(['ث', 'ذ', 'ظ']);

export const LETTER_EXAMPLES: Record<string, Example[]> = {
  ا: [
    E('first', 'في الأول', 'أرنب', 'أَرْنَب', 0, 'rabbit', rabbit),
    E('middle', 'في النص', 'فأر', 'فَأْر', 1, 'mouse', mouse),
    E('last', 'في الآخر', 'بابا', 'بَابَا', 3, 'man', man),
  ],
  ب: [
    E('first', 'في الأول', 'بيت', 'بَيْت', 0, 'house', house),
    E('middle', 'في النص', 'خبز', 'خُبْز', 1, 'bread', bread),
    E('last', 'في الآخر', 'كلب', 'كَلْب', 2, 'dog', dog),
  ],
  ت: [
    E('first', 'في الأول', 'تفاحة', 'تُفَّاحَة', 0, 'apple', apple),
    E('middle', 'في النص', 'كتكوت', 'كَتْكُوت', 1, 'chick', chick),
    E('last', 'في الآخر', 'بنت', 'بِنْت', 2, 'girl', girl),
  ],
  ث: [
    E('first', 'في الأول', 'ثعلب', 'ثَعْلَب', 0, 'fox', fox),
    E('middle', 'في النص', 'أثاث', 'أَثَاث', 1, 'sofa', sofa),
  ],
  ج: [
    E('first', 'في الأول', 'جمل', 'جَمَل', 0, 'camel', camel),
    E('middle', 'في النص', 'دجاجة', 'دَجَاجَة', 1, 'hen', hen),
    E('last', 'في الآخر', 'برج', 'بُرْج', 2, 'tower', tower),
  ],
  ح: [
    E('first', 'في الأول', 'حقيبة', 'حَقِيبَة', 0, 'bag', bag),
    E('middle', 'في النص', 'سحابة', 'سَحَابَة', 1, 'cloud', cloud),
    E('last', 'في الآخر', 'ملح', 'مِلْح', 2, 'salt', salt),
  ],
  خ: [
    E('first', 'في الأول', 'خروف', 'خَرُوف', 0, 'sheep', sheep),
    E('middle', 'في النص', 'نخلة', 'نَخْلَة', 1, 'palm', palm),
    E('last', 'في الآخر', 'بطيخ', 'بَطِّيخ', 3, 'watermelon', watermelon),
  ],
  د: [
    E('first', 'في الأول', 'دب', 'دُبّ', 0, 'bear', bear),
    E('middle', 'في النص', 'مدينة', 'مَدِينَة', 1, 'city', city),
    E('last', 'في الآخر', 'قرد', 'قِرْد', 2, 'monkey', monkey),
  ],
  ذ: [
    E('first', 'في الأول', 'ذرة', 'ذُرَة', 0, 'corn', corn),
    E('middle', 'في النص', 'حذاء', 'حِذَاء', 1, 'shoe', shoe),
  ],
  ر: [
    E('first', 'في الأول', 'ريشة', 'رِيشَة', 0, 'feather', feather),
    E('middle', 'في النص', 'زرافة', 'زَرَافَة', 1, 'giraffe', giraffe),
    E('last', 'في الآخر', 'جزر', 'جَزَر', 2, 'carrot', carrot),
  ],
  ز: [
    E('first', 'في الأول', 'زهرة', 'زَهْرَة', 0, 'flower', flower),
    E('middle', 'في النص', 'مزرعة', 'مَزْرَعَة', 1, 'farm', farm),
    E('last', 'في الآخر', 'أرز', 'أَرُزّ', 2, 'rice', rice),
  ],
  س: [
    E('first', 'في الأول', 'ساعة', 'سَاعَة', 0, 'clock', clock),
    E('middle', 'في النص', 'مسطرة', 'مِسْطَرَة', 1, 'ruler', ruler),
    E('last', 'في الآخر', 'شمس', 'شَمْس', 2, 'sun', sun),
  ],
  ش: [
    E('first', 'في الأول', 'شجرة', 'شَجَرَة', 0, 'tree', tree),
    E('middle', 'في النص', 'مشمش', 'مِشْمِش', 1, 'peach', peach),
    E('last', 'في الآخر', 'عش', 'عُشّ', 1, 'nest', nest),
  ],
  ص: [
    E('first', 'في الأول', 'صاروخ', 'صَارُوخ', 0, 'rocket', rocket),
    E('middle', 'في النص', 'عصفور', 'عُصْفُور', 1, 'bird', bird),
    E('last', 'في الآخر', 'مقص', 'مِقَصّ', 2, 'scissors', scissors),
  ],
  ض: [
    E('first', 'في الأول', 'ضفدع', 'ضِفْدَع', 0, 'frog', frog),
    E('middle', 'في النص', 'بيضة', 'بَيْضَة', 2, 'egg', egg),
    E('last', 'في الآخر', 'أرض', 'أَرْض', 2, 'globe', globe),
  ],
  ط: [
    E('first', 'في الأول', 'طيارة', 'طَيَّارَة', 0, 'plane', plane),
    E('middle', 'في النص', 'بطة', 'بَطَّة', 1, 'duck', duck),
    E('last', 'في الآخر', 'قط', 'قِطّ', 1, 'cat', cat),
  ],
  ظ: [
    E('first', 'في الأول', 'ظرف', 'ظَرْف', 0, 'envelope', envelope),
    E('middle', 'في النص', 'مظلة', 'مِظَلَّة', 1, 'umbrella', umbrella),
  ],
  ع: [
    E('first', 'في الأول', 'عربية', 'عَرَبِيَّة', 0, 'car', car),
    E('middle', 'في النص', 'لعبة', 'لُعْبَة', 1, 'teddy', teddy),
    E('last', 'في الآخر', 'مربع', 'مُرَبَّع', 3, 'square', square),
  ],
  غ: [
    E('first', 'في الأول', 'غزال', 'غَزَال', 0, 'deer', deer),
    E('middle', 'في النص', 'بغبغان', 'بَغْبَغَان', 1, 'parrot', parrot),
    E('last', 'في الآخر', 'دماغ', 'دِمَاغ', 3, 'brain', brain),
  ],
  ف: [
    E('first', 'في الأول', 'فراولة', 'فَرَاوْلَة', 0, 'strawberry', strawberry),
    E('middle', 'في النص', 'خفاش', 'خُفَّاش', 1, 'bat', bat),
    E('last', 'في الآخر', 'صوف', 'صُوف', 2, 'yarn', yarn),
  ],
  ق: [
    E('first', 'في الأول', 'قمر', 'قَمَر', 0, 'moon', moon),
    E('middle', 'في النص', 'بقرة', 'بَقَرَة', 1, 'cow', cow),
    E('last', 'في الآخر', 'طبق', 'طَبَق', 2, 'plate', plate),
  ],
  ك: [
    E('first', 'في الأول', 'كتاب', 'كِتَاب', 0, 'book', book),
    E('middle', 'في النص', 'سمكة', 'سَمَكَة', 2, 'fish', fish),
    E('last', 'في الآخر', 'ديك', 'دِيك', 2, 'rooster', rooster),
  ],
  ل: [
    E('first', 'في الأول', 'ليمون', 'لَيْمُون', 0, 'lemon', lemon),
    E('middle', 'في النص', 'قلم', 'قَلَم', 1, 'pencil', pencil),
    E('last', 'في الآخر', 'فيل', 'فِيل', 2, 'elephant', elephant),
  ],
  م: [
    E('first', 'في الأول', 'موز', 'مَوْز', 0, 'banana', banana),
    E('middle', 'في النص', 'تمساح', 'تِمْسَاح', 1, 'crocodile', crocodile),
    E('last', 'في الآخر', 'فم', 'فَم', 1, 'mouth', mouth),
  ],
  ن: [
    E('first', 'في الأول', 'نحلة', 'نَحْلَة', 0, 'bee', bee),
    E('middle', 'في النص', 'عنب', 'عِنَب', 1, 'grapes', grapes),
    E('last', 'في الآخر', 'حصان', 'حِصَان', 3, 'horse', horse),
  ],
  ه: [
    E('first', 'في الأول', 'هدية', 'هَدِيَّة', 0, 'gift', gift),
    E('middle', 'في النص', 'نهر', 'نَهْر', 1, 'river', river),
    E('last', 'في الآخر', 'وجه', 'وَجْه', 2, 'face', face),
  ],
  و: [
    E('first', 'في الأول', 'وردة', 'وَرْدَة', 0, 'rose', rose),
    E('middle', 'في النص', 'حوت', 'حُوت', 1, 'whale', whale),
    E('last', 'في الآخر', 'دلو', 'دَلْو', 2, 'bucket', bucket),
  ],
  ي: [
    E('first', 'في الأول', 'يد', 'يَد', 0, 'hand', hand),
    E('middle', 'في النص', 'خيط', 'خَيْط', 1, 'thread', thread),
    E('last', 'في الآخر', 'كرسي', 'كُرْسِيّ', 3, 'chair', chair),
  ],
};

export function examplesFor(key: string | null | undefined): Example[] | null {
  if (!key) return null;
  return LETTER_EXAMPLES[key.trim()] ?? null;
}

const HARAKA = /[\u064B-\u0652\u0670]/;

/**
 * Split a vocalized word into letters, each keeping its own harakat, and return
 * what comes before the taught letter, the letter itself, and what follows.
 */
export function splitAround(vocalized: string, index: number) {
  const clusters: string[] = [];
  for (const ch of vocalized) {
    if (HARAKA.test(ch) && clusters.length > 0) {
      clusters[clusters.length - 1] += ch;
    } else {
      clusters.push(ch);
    }
  }
  return {
    before: clusters.slice(0, index).join(''),
    at: clusters[index] ?? '',
    after: clusters.slice(index + 1).join(''),
  };
}
