import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Volume2 } from 'lucide-react';
import { getContent } from '@/lib/db';
import { Loading } from '@/components/ui';
import { Mascot, type Mood } from './Mascot';
import { LetterBackdrop } from './LetterBackdrop';
import { sfx, unlockSound } from './sfx';
import { cancelQueued, playAfterCurrent, playClip } from './audio';
import { letterName } from './words';
import { examplesFor, splitAround, type Example } from './examples';
import { baseLetter } from '@/learning/SubjectItems';
import './lesson.css';

/**
 * One letter, three words: first, middle, last. Three plates, each one a tap
 * that says its word, with the letter coloured wherever it sits. This is the
 * screen a child sees after he picks a letter and before the lesson.
 */
export function ExamplesScreen() {
  const { childId, contentId } = useParams<{ childId: string; contentId: string }>();
  const navigate = useNavigate();
  const [key, setKey] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [mood, setMood] = useState<Mood>('idle');
  const [tapped, setTapped] = useState<number | null>(null);

  const examples = examplesFor(key);
  const lessonHref = `/app/kid/${childId}/lesson/${contentId}`;

  useEffect(() => {
    if (!contentId) return;
    let alive = true;
    getContent(contentId)
      .then((row) => {
        if (!alive) return;
        const k = baseLetter(row?.title) || baseLetter(row?.letter);
        setKey(k || null);
        // A letter with no examples goes straight to its lesson, as before.
        if (!examplesFor(k)) navigate(lessonHref, { replace: true });
      })
      .catch(() => undefined)
      .finally(() => {
        if (alive) setLoaded(true);
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contentId]);

  // The first word speaks on arrival: the screen must not wait for a tap.
  useEffect(() => {
    const first = examplesFor(key)?.[0];
    if (!first) return;
    setMood('talk');
    // The letter he just picked is still saying its name; the first word waits
    // its turn instead of cutting it off.
    playAfterCurrent(first.audioUrl);
    const id = window.setTimeout(() => setMood('idle'), 7000);
    return () => window.clearTimeout(id);
  }, [key]);

  if (!loaded || !key || !examples) return <Loading />;

  const onCard = (i: number, ex: Example) => {
    unlockSound();
    cancelQueued();
    sfx.pop();
    setTapped(i);
    setMood('talk');
    void playClip(ex.audioUrl).then(() => setMood('idle'));
    window.setTimeout(() => {
      setTapped(null);
      setMood('idle');
    }, 900);
  };

  return (
    <div dir="rtl" className="lesson relative flex min-h-[100dvh] flex-col overflow-hidden bg-cream">
      <LetterBackdrop glyph={key} />

      <header className="relative flex items-center justify-between px-4 pt-4">
        <button
          onClick={() => navigate(`/app/kid/${childId}/play/letters`, { replace: true })}
          aria-label="رجوع"
          className="press flex h-12 w-12 items-center justify-center rounded-full bg-card shadow-soft"
        >
          <ArrowRight className="h-6 w-6 text-navy" />
        </button>
        <div className="h-12 w-12" />
      </header>

      <div className="relative flex items-end gap-2 pl-5 pr-3 pt-2">
        <button onClick={() => sfx.pop()} aria-label="بندق" className="press shrink-0 rounded-full">
          <Mascot mood={mood} size={74} />
        </button>
        <div className="relative mb-3 max-w-[250px] rounded-2xl rounded-br-md bg-card px-3.5 py-2 shadow-soft">
          <p className="font-ui text-[15px] font-bold leading-snug text-navy">
            {examples.length >= 3
              ? `شوف ${letterName(key)} في الأول، في النص، وفي الآخر`
              : `شوف ${letterName(key)} في الأول، وفي النص`}
          </p>
        </div>
      </div>

      <main className="lesson__step relative flex flex-1 flex-col items-center justify-center gap-3 px-4 py-2">
        {examples.map((ex, i) => {
          const parts = splitAround(ex.vocalized, ex.index);
          return (
            <button
              key={ex.slug}
              onClick={() => onCard(i, ex)}
              aria-label={ex.word}
              className={`press flex w-full max-w-sm items-center gap-3 rounded-[28px] bg-card px-3 py-2.5 shadow-soft ${
                tapped === i ? 'anim-pop' : ''
              }`}
            >
              <span className="flex h-[76px] w-[76px] shrink-0 items-center justify-center rounded-2xl bg-cream">
                <img src={ex.art} alt={ex.word} draggable={false} className="h-[58px] w-[58px]" />
              </span>
              <span className="flex flex-1 flex-col items-start gap-0.5">
                <span className="whitespace-nowrap font-naskh text-4xl font-bold leading-none">
                  <span className="text-navy">{parts.before}</span>
                  <span className="text-primary">{parts.at}</span>
                  <span className="text-navy">{parts.after}</span>
                </span>
                <span className="rounded-full bg-sand px-2.5 py-0.5 font-ui text-[13px] font-bold text-muted">
                  {ex.label}
                </span>
              </span>
              <Volume2 className="h-6 w-6 shrink-0 text-orange" />
            </button>
          );
        })}

        {/* Three letters have no word a child knows that ends in them. Saying so
            is better than a picture that means nothing. */}
        {examples.length < 3 && (
          <div className="mt-1 flex w-full max-w-sm items-center justify-center rounded-[24px] border-2 border-dashed border-muted/30 bg-card/50 px-4 py-3">
            <p className="text-center font-ui text-[15px] font-bold leading-snug text-muted">
              {`مفيش كلمة بتنتهي بال${letterName(key).replace(/^ال/, '')}`}
            </p>
          </div>
        )}
      </main>

      <footer className="relative px-5 pb-16 pt-2">
        <button
          onClick={() => {
            unlockSound();
            sfx.tap();
            navigate(lessonHref);
          }}
          className="press flex h-16 w-full items-center justify-center rounded-full bg-primary font-ui text-xl font-bold text-white shadow-soft"
        >
          يلا نتعلم
        </button>
      </footer>
    </div>
  );
}
