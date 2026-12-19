import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Volume2, ArrowRight, ArrowLeft } from 'lucide-react';
import { getContent, listAllContent } from '@/lib/db';
import { baseLetter } from '@/learning/SubjectItems';
import { useProgress } from '@/learning/useProgress';
import { Loading } from '@/components/ui';
import { ar } from '@/i18n/ar';
import { letterAudio } from '@/lesson/words';
import { numberAudio } from '@/lesson/numbers';
import { playClip } from '@/lesson/audio';
import type { Content, LetterForm } from '@/lib/types';

const formOrder: LetterForm[] = ['isolated', 'initial', 'medial', 'final'];

/**
 * The glyph of a positional form. Some rows keep the plain letter in `letter`
 * and the joined glyph in `title`, others the other way round, so the glyph is
 * whichever field is not just the bare letter.
 */
function glyphFor(row: Content, base: string): string {
  const letter = (row.letter ?? '').trim();
  const title = (row.title ?? '').trim();
  if (letter && baseLetter(letter) === base && letter !== base) return letter;
  if (title && baseLetter(title) === base && title !== base) return title;
  return letter || title || base;
}

export function LetterScreen() {
  const { childId, contentId } = useParams<{ childId: string; contentId: string }>();
  const navigate = useNavigate();
  const { saveAttempt } = useProgress(childId ?? '');
  const [item, setItem] = useState<Content | null>(null);
  const [forms, setForms] = useState<Content[]>([]);
  const [formIndex, setFormIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!contentId) return;
    let alive = true;
    (async () => {
      try {
        const c = await getContent(contentId);
        if (!alive) return;
        setItem(c);
        if (c?.kind === 'letter') {
          // The positional forms of one letter sit in different stages, so the
          // whole letter is assembled from every stage before it is shown.
          const all = await listAllContent();
          if (!alive) return;
          const base = baseLetter(c.title) || baseLetter(c.letter);
          const byForm = new Map<string, Content>();
          for (const row of all) {
            if (row.kind !== 'letter') continue;
            if ((baseLetter(row.title) || baseLetter(row.letter)) !== base) continue;
            const key = row.letter_form ?? 'isolated';
            const existing = byForm.get(key);
            // Prefer the row that actually carries the joined glyph.
            if (!existing || (glyphFor(existing, base) === base && glyphFor(row, base) !== base)) {
              byForm.set(key, row);
            }
          }
          const ordered = formOrder
            .map((f) => byForm.get(f))
            .filter((x): x is Content => Boolean(x));
          setForms(ordered);
          const start = ordered.findIndex((r) => r.id === c.id);
          setFormIndex(start >= 0 ? start : 0);
        }
      } catch (e) {
        console.error('letter screen failed', e);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [contentId]);

  const current = item ? forms[formIndex] ?? item : null;
  const base = item ? baseLetter(item.title) || baseLetter(item.letter) : '';
  // A number or a letter speaks the moment the screen opens, and again on every
  // positional form. The database column wins; with no row URL the clips
  // shipped in public/audio are read by convention.
  const audio = current
    ? current.audio_url ??
      item?.audio_url ??
      (current.kind === 'number'
        ? numberAudio(current.letter ?? current.title)
        : letterAudio(base))
    : null;

  useEffect(() => {
    if (!audio) return;
    void playClip(audio, { restart: false });
  }, [audio]);

  if (loading || !item || !current) return <Loading />;
  const glyph = forms.length > 0 ? glyphFor(current, base) : item.letter ?? item.title;
  const isLast = formIndex >= forms.length - 1;

  const playAudio = () => {
    if (!audio) return;
    void playClip(audio);
  };

  const goBack = () =>
    navigate(`/app/kid/${childId}/play/${item.kind === 'number' ? 'numbers' : 'letters'}`, {
      replace: true,
    });

  const next = async () => {
    try {
      await saveAttempt({
        contentId: current.id,
        correct: true,
        stars: 1,
        status: 'done',
      });
    } catch (e) {
      console.error('progress save failed', e);
    }
    if (!isLast) {
      setFormIndex((i) => i + 1);
    } else {
      goBack();
    }
  };

  return (
    <div
      dir="rtl"
      className="flex min-h-screen flex-col items-center justify-center bg-cream px-6 py-10"
    >
      <button
        onClick={goBack}
        aria-label={ar.back}
        className="absolute right-4 top-6 flex h-14 w-14 items-center justify-center rounded-full bg-card shadow-soft transition active:scale-95"
      >
        <ArrowRight className="h-7 w-7 text-navy" />
      </button>

      <div className="flex w-full max-w-sm flex-col items-center justify-center gap-2 rounded-card bg-card px-4 py-6 shadow-soft">
        {item.image_url && (
          <img
            src={item.image_url}
            alt={item.title}
            className="h-28 w-28 rounded-2xl object-cover"
          />
        )}
        <span className="font-naskh text-8xl font-bold leading-tight text-navy">{glyph}</span>
        {current.letter_form && (
          <span className="font-ui text-base font-bold text-muted">
            {ar.letterForms[current.letter_form] ?? ''}
          </span>
        )}
      </div>

      {audio ? (
        <button
          onClick={playAudio}
          aria-label={ar.listenSound}
          className="mt-6 flex h-24 w-24 items-center justify-center rounded-full bg-orange text-white shadow-soft transition active:scale-95"
        >
          <Volume2 className="h-11 w-11" />
        </button>
      ) : (
        <p className="mt-4 max-w-xs text-center font-ui text-sm text-muted">{ar.noAudioYet}</p>
      )}

      {forms.length > 1 && (
        <div className="mt-6 grid w-full max-w-sm grid-cols-4 gap-3">
          {forms.map((f, i) => (
            <button
              key={f.id}
              onClick={() => setFormIndex(i)}
              className={`flex h-24 flex-col items-center justify-center rounded-2xl transition active:scale-95 ${
                i === formIndex ? 'bg-tint ring-2 ring-primary' : 'bg-sand'
              }`}
            >
              <span className="font-naskh text-3xl font-bold text-navy">{glyphFor(f, base)}</span>
              <span className="mt-1 font-ui text-xs text-muted">
                {ar.letterForms[f.letter_form ?? ''] ?? ''}
              </span>
            </button>
          ))}
        </div>
      )}

      <button
        onClick={next}
        className="mt-10 flex h-20 min-w-72 items-center justify-center gap-3 rounded-full bg-primary px-10 font-ui text-2xl font-bold text-white shadow-soft transition active:scale-95"
      >
        {!isLast && <ArrowLeft className="h-8 w-8" />}
        {ar.nextLetter}
      </button>
    </div>
  );
}
