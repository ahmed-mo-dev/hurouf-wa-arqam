/**
 * The stories are written in Egyptian Arabic, one minute each, and every one of
 * them hangs on a letter or a number the child has met in the lesson, so the
 * story is a place to hear that letter again rather than a separate world.
 *
 * They live here as data, not as database rows yet: the reader is the same
 * shape a stored story would have (pages of text plus one thing to touch), so
 * moving them into the content table later is a data change, not a rewrite.
 */
export interface StoryPage {
  /** One short sentence, masri, the way a parent would tell it. */
  text: string;
  /** The one thing on the page the child taps. */
  art: string;
  /** What the tap does, in the child's words. */
  tap: string;
}

export interface Story {
  id: string;
  title: string;
  /** The letter or number the story is built on. */
  focus: string;
  focusLabel: string;
  tint: string;
  pages: StoryPage[];
}

export const stories: Story[] = [
  {
    id: 'balloon',
    title: 'بندق والبالونة',
    focus: 'ب',
    focusLabel: 'حرف الباء',
    tint: 'bg-tint',
    pages: [
      { text: 'بندق كان قاعد في البلكونة.', art: '🐱', tap: 'دوس على بندق' },
      { text: 'شاف بالونة حمرا كبيرة طايرة في السما.', art: '🎈', tap: 'دوس على البالونة' },
      { text: 'البالونة راحت وقعت فوق الشجرة.', art: '🌳', tap: 'دوس على الشجرة' },
      { text: 'بندق نط ونط لحد ما وصلها.', art: '🐱', tap: 'دوس على بندق' },
      { text: 'خد البالونة وقال: برافو يا بندق!', art: '🎉', tap: 'دوس على النجمة' },
      { text: 'بندق، بالونة، بلكونة. كلهم فيهم حرف الباء.', art: 'ب', tap: 'دوس على الحرف' },
    ],
  },
  {
    id: 'sousou',
    title: 'سوسو السمكة',
    focus: 'س',
    focusLabel: 'حرف السين',
    tint: 'bg-mint',
    pages: [
      { text: 'سوسو سمكة صغيرة عايشة في بحر أزرق.', art: '🐟', tap: 'دوس على سوسو' },
      { text: 'كل يوم الصبح بتسبح وتلعب مع أصحابها.', art: '🌊', tap: 'دوس على الميّة' },
      { text: 'شافت نجمة بحر صغيرة تايهة لوحدها.', art: '⭐', tap: 'دوس على النجمة' },
      { text: 'سوسو قالت لها: تعالي نلعب مع بعض.', art: '🐠', tap: 'دوس على سوسو' },
      { text: 'بقوا أصحاب وسبحوا في البحر كله.', art: '🐬', tap: 'دوس على البحر' },
      { text: 'سوسو، سمكة، سبح. كلهم فيهم حرف السين.', art: 'س', tap: 'دوس على الحرف' },
    ],
  },
  {
    id: 'drops',
    title: 'تلات قطرات ميّ',
    focus: '٣',
    focusLabel: 'رقم تلاتة',
    tint: 'bg-sand',
    pages: [
      { text: 'تلات قطرات ميّ وقعوا على ورقة شجرة.', art: '💧', tap: 'دوس على القطرة' },
      { text: 'الأولى شربتها الشمس وطارت في الهوا.', art: '☀️', tap: 'دوس على الشمس' },
      { text: 'التانية وقعت على الأرض واختفت.', art: '🌍', tap: 'دوس على الأرض' },
      { text: 'التالتة فضلت على الورقة.', art: '💧', tap: 'دوس على القطرة' },
      { text: 'الورقة شربتها وبقت خضرا وحلوة.', art: '🌱', tap: 'دوس على الزرعة' },
      { text: 'تلاتة ناقص اتنين يساوي واحد.', art: '٣', tap: 'دوس على الرقم' },
    ],
  },
];
