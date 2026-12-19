import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Star, Volume2 } from 'lucide-react';
import { getChildById, listAllContent } from '@/lib/db';
import { useProgress } from '@/learning/useProgress';
import { Mascot, type Mood } from './Mascot';
import { LetterBackdrop } from './LetterBackdrop';
import { burst } from './confetti';
import { sfx, unlockSound } from './sfx';
import { DOTTED, harakaFor, wearing } from './harakat';
import { shuffle } from './subject';
import { playClip } from './audio';
import './lesson.css';

type Step = 'meet' | 'hear' | 'find' | 'add' | 'reward';
const STEPS: Step[] = ['meet', 'hear', 'find', 'add', 'reward'];

function vibrate(pattern: number | number[]) {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    // no haptics on this device
  }
}

/**
 * One حركة, end to end: he sees the mark on a letter, hears it, finds it among
 * marks that are not it, then puts it on other letters himself. Five screens,
 * one thing to touch on each, nothing to read.
 */
export function HarakaLesson() {
  const { childId, harakaKey } = useParams<{ childId: string; harakaKey: string }>();
  const navigate = useNavigate();
  const haraka = useMemo(() => harakaFor(harakaKey), [harakaKey]);

  const { saveAttempt } = useProgress(childId ?? '');
  const [contentId, setContentId] = useState<string | null>(null);
  const savedRef = useRef(false);
  const [kidName, setKidName] = useState('');
  const [step, setStep] = useState<Step>('meet');
  const [mood, setMood] = useState<Mood>('idle');
  const [meetTap, setMeetTap] = useState(false);
  const [findRight, setFindRight] = useState<number | null>(null);
  const [findWrong, setFindWrong] = useState<number | null>(null);
  const [addIndex, setAddIndex] = useState(0);
  const [placed, setPlaced] = useState(false);

  const confettiRef = useRef<HTMLCanvasElement | null>(null);
  const timers = useRef<number[]>([]);

  const later = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timers.current.push(id);
    return id;
  }, []);

  useEffect(
    () => () => {
      timers.current.forEach((id) => window.clearTimeout(id));
      timers.current = [];
    },
    [],
  );

  useEffect(() => {
    if (!childId) return;
    let alive = true;
    getChildById(childId)
      .then((child) => {
        if (alive) setKidName((child?.name ?? '').trim());
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [childId]);

  const findOptions = useMemo(() => {
    if (!haraka) return [];
    const right = { glyph: wearing(haraka.carrier, haraka.mark), correct: true };
    const wrong = haraka.others.map((m) => ({
      glyph: wearing(haraka.carrier, m),
      correct: false,
    }));
    return shuffle([right, ...wrong]);
  }, [haraka]);

  // The haraka's own row in the content table carries its stars and its done
  // mark, exactly like a letter, so the road behaves the same way.
  useEffect(() => {
    if (!haraka) return;
    listAllContent()
      .then((all) => {
        const row = all.find((r) => r.kind === 'haraka' && (r.title ?? '').trim() === haraka.key);
        if (row) setContentId(row.id);
      })
      .catch(() => undefined);
  }, [haraka]);

  useEffect(() => {
    if (step !== 'reward' || !contentId || savedRef.current) return;
    savedRef.current = true;
    void saveAttempt({ contentId, correct: true, stars: 3, status: 'done' }).catch(() => undefined);
  }, [step, contentId, saveAttempt]);

  // The mark speaks when it appears, not when it is tapped.
  useEffect(() => {
    if (!haraka) return;
    if (step !== 'meet' && step !== 'hear') return;
    if (!haraka.audioUrl) return;
    setMood('talk');
    void playClip(haraka.audioUrl, { restart: false }).then((ok) => {
      if (!ok) setMood('idle');
    });
    const id = window.setTimeout(() => setMood('idle'), 6500);
    return () => window.clearTimeout(id);
  }, [step, haraka]);

  if (!haraka) {
    return (
      <div dir="rtl" className="flex min-h-[100dvh] flex-col items-center justify-center gap-6 bg-cream px-6">
        <Mascot mood="sad" size={110} />
        <p className="text-center font-ui text-lg font-bold text-navy">مش لاقي الحركة دي</p>
        <button
          onClick={() => navigate(`/app/kid/${childId}/harakat`, { replace: true })}
          className="press flex h-14 items-center justify-center rounded-full bg-primary px-8 font-ui text-lg font-bold text-white shadow-soft"
        >
          رجوع للحركات
        </button>
      </div>
    );
  }

  const backToMap = () => navigate(`/app/kid/${childId}/harakat`, { replace: true });
  const currentIndex = STEPS.indexOf(step);
  const bigGlyph = 'font-naskh font-bold leading-none text-navy';
  const carrier = haraka.carriers[Math.min(addIndex, haraka.carriers.length - 1)];
  const carrierGlyph = placed ? wearing(carrier, haraka.mark) : carrier;

  const play = (url: string | null) => {
    unlockSound();
    if (!url) {
      sfx.pop();
      setMood('talk');
      later(() => setMood('idle'), 1200);
      return;
    }
    setMood('talk');
    void playClip(url).then((ok) => {
      if (!ok) {
        setMood('idle');
        sfx.pop();
      }
    });
    later(() => setMood('idle'), 6500);
  };

  const advance = useCallback(() => {
    setStep((s) => {
      const i = STEPS.indexOf(s);
      return STEPS[Math.min(i + 1, STEPS.length - 1)];
    });
    setFindRight(null);
    setFindWrong(null);
    setPlaced(false);
  }, []);

  const onMeet = () => {
    unlockSound();
    sfx.pop();
    setMeetTap(true);
    setMood('happy');
    later(() => {
      setMood('idle');
      setMeetTap(false);
      advance();
    }, 820);
  };

  const onFind = (index: number, correct: boolean) => {
    unlockSound();
    if (findRight !== null) return;
    if (!correct) {
      vibrate(40);
      sfx.wrong();
      setFindWrong(index);
      setMood('sad');
      later(() => {
        setFindWrong(null);
        setMood('idle');
      }, 620);
      return;
    }
    sfx.correct();
    vibrate([18, 40, 24]);
    setFindRight(index);
    setMood('happy');
    play(haraka.soundUrls?.[haraka.carrier] ?? null);
    later(advance, 1250);
  };

  const onPlace = () => {
    if (placed) return;
    unlockSound();
    setPlaced(true);
    setMood('happy');
    play(haraka.soundUrls?.[carrier] ?? null);
    later(() => {
      if (addIndex + 1 < haraka.carriers.length) {
        setAddIndex((n) => n + 1);
        setPlaced(false);
        setMood('idle');
      } else {
        setMood('idle');
        advance();
      }
    }, 1300);
  };

  useEffect(() => {
    if (step === 'reward') {
      unlockSound();
      sfx.win();
      vibrate([20, 60, 30, 60, 40]);
      if (confettiRef.current) burst(confettiRef.current, { count: 85 });
    }
  }, [step]);

  const bubble = useMemo(() => {
    switch (step) {
      case 'meet':
        return `شوف العلامة الصغيرة دي… دي ${haraka.name}`;
      case 'hear':
        return 'اسمع كويس… وبعدين قولها معايا';
      case 'find':
        return `فين الحرف اللي عليه ${haraka.name}؟`;
      case 'add':
        return `حط ${haraka.name} على الحرف`;
      case 'reward':
        return `برافو${kidName ? ` يا ${kidName}` : ''}! خلصت درس ${haraka.name}`;
      default:
        return '';
    }
  }, [step, haraka, kidName]);

  return (
    <div dir="rtl" className="lesson relative flex min-h-[100dvh] flex-col overflow-hidden bg-cream">
      <LetterBackdrop glyph={wearing(haraka.carrier, haraka.mark)} showGlyph={step !== 'reward'} />

      <header className="relative flex items-center justify-between px-4 pt-4">
        <button
          onClick={backToMap}
          aria-label="رجوع"
          className="press flex h-12 w-12 items-center justify-center rounded-full bg-card shadow-soft"
        >
          <ArrowRight className="h-6 w-6 text-navy" />
        </button>
        <div className="flex items-center gap-1.5">
          {STEPS.map((s, i) => (
            <span
              key={s}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === currentIndex ? 'w-7 bg-primary' : i < currentIndex ? 'w-2 bg-primary/50' : 'w-2 bg-sand'
              }`}
            />
          ))}
        </div>
        <div className="h-12 w-12" />
      </header>

      <div className="relative flex items-end gap-2 pl-5 pr-3 pt-3">
        <button onClick={() => sfx.pop()} aria-label="بندق" className="press shrink-0 rounded-full">
          <Mascot mood={mood} size={74} />
        </button>
        <div className="relative mb-3 max-w-[250px] rounded-2xl rounded-br-md bg-card px-3.5 py-2 shadow-soft">
          <p className="font-ui text-[15px] font-bold leading-snug text-navy">{bubble}</p>
        </div>
      </div>

      <main key={step} className="lesson__step relative flex flex-1 flex-col items-center justify-center gap-4 px-4 py-2">
        {step === 'meet' && (
          <>
            <button
              onClick={onMeet}
              className={`press flex h-[230px] w-[230px] flex-col items-center justify-center gap-1 rounded-[52px] bg-card shadow-soft ${
                meetTap ? 'anim-pop' : 'anim-glow'
              }`}
            >
              <span className={`${bigGlyph} text-[150px]`}>{wearing(haraka.carrier, haraka.mark)}</span>
            </button>
            <div className="flex items-center gap-2 rounded-full bg-card px-4 py-2 shadow-soft">
              <span className="font-naskh text-5xl leading-none text-orange">
                {DOTTED}
                {haraka.mark}
              </span>
              <span className="font-ui text-lg font-bold text-navy">{haraka.name}</span>
            </div>
            <p className="font-ui text-lg font-bold text-navy/50">دوس على الحرف</p>
          </>
        )}

        {step === 'hear' && (
          <>
            <div className="flex h-[190px] w-[190px] items-center justify-center rounded-[44px] bg-card shadow-soft">
              <span className={`${bigGlyph} text-[124px] ${mood === 'talk' ? 'anim-pulse' : ''}`}>
                {wearing(haraka.carrier, haraka.mark)}
              </span>
            </div>

            {haraka.audioUrl ? (
              <button
                onClick={() => play(haraka.audioUrl)}
                aria-label="اسمع الصوت"
                className="press flex h-24 w-24 items-center justify-center rounded-full bg-orange text-white shadow-soft"
              >
                <Volume2 className="h-12 w-12" />
              </button>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <button
                  onClick={() => play(null)}
                  className="press flex items-center gap-2 rounded-full bg-tint px-7 py-3.5 font-ui text-xl font-bold text-navy shadow-soft"
                >
                  <span>قول معايا</span>
                  <span className="font-naskh text-2xl">{wearing(haraka.carrier, haraka.mark)}</span>
                </button>
                <span className="rounded-full bg-sand px-3 py-1 font-ui text-[11px] font-bold text-muted">
                  الصوت هيتسجل قريب
                </span>
              </div>
            )}
          </>
        )}

        {step === 'find' && (
          <>
            <div className="flex items-center gap-2 rounded-full bg-card px-4 py-2 shadow-soft">
              <span className="font-naskh text-5xl leading-none text-orange">
                {DOTTED}
                {haraka.mark}
              </span>
              <span className="font-ui text-lg font-bold text-navy">{haraka.name}</span>
            </div>
            <div className="flex items-center justify-center gap-4">
              {findOptions.map((opt, i) => {
                const isRight = findRight === i;
                const isWrong = findWrong === i;
                return (
                  <button
                    key={opt.glyph + i}
                    onClick={() => onFind(i, opt.correct)}
                    className={`press flex h-[104px] w-[104px] items-center justify-center rounded-[30px] bg-card shadow-soft ${
                      isRight ? 'anim-pop ring-4 ring-primary' : ''
                    } ${isWrong ? 'anim-wiggle' : ''}`}
                  >
                    <span className={`${bigGlyph} text-[64px]`}>{opt.glyph}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {step === 'add' && (
          <>
            <div className="relative flex h-[210px] w-[210px] items-center justify-center rounded-[48px] bg-card shadow-soft">
              <span className={`${bigGlyph} text-[136px] ${placed ? 'anim-pop' : ''}`}>
                {carrierGlyph}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              {haraka.carriers.map((c, i) => (
                <span
                  key={c}
                  className={`h-2 w-2 rounded-full ${
                    i < addIndex ? 'bg-primary' : i === addIndex ? 'w-5 bg-primary' : 'bg-sand'
                  }`}
                />
              ))}
            </div>
            <button
              onClick={onPlace}
              className="press flex h-24 w-24 items-center justify-center rounded-full bg-card shadow-soft ring-2 ring-orange/50"
              aria-label={`حط ${haraka.name}`}
            >
              <span className="font-naskh text-6xl leading-none text-orange">
                {DOTTED}
                {haraka.mark}
              </span>
            </button>
          </>
        )}

        {step === 'reward' && (
          <>
            <canvas
              ref={confettiRef}
              className="pointer-events-none absolute inset-0 h-full w-full"
            />
            <div className="relative flex flex-col items-center gap-3">
              <div className="flex items-end">
                <Mascot mood="cheer" size={104} />
                <div className="anim-star mb-4 -mr-4 flex h-16 w-16 items-center justify-center rounded-full bg-orange shadow-soft">
                  <Star className="h-9 w-9 text-white" fill="#FFFFFF" />
                </div>
              </div>
              <p className="font-ui text-3xl font-bold text-navy">
                برافو{kidName ? ` يا ${kidName}` : ''}!
              </p>
              <div className="flex items-center gap-2">
                {[0, 1, 2].map((i) => (
                  <Star
                    key={i}
                    className="anim-star h-9 w-9 text-orange"
                    fill="#E39B5C"
                    style={{ animationDelay: `${140 + i * 150}ms` }}
                  />
                ))}
              </div>
              <div className="mt-1 flex h-24 w-24 items-center justify-center rounded-3xl bg-card shadow-soft">
                <span className={`${bigGlyph} text-5xl`}>{wearing(haraka.carrier, haraka.mark)}</span>
              </div>
            </div>
          </>
        )}
      </main>

      <footer className="relative px-5 pb-16 pt-2">
        {step === 'hear' && (
          <button
            onClick={() => {
              unlockSound();
              sfx.tap();
              advance();
            }}
            className="press flex h-16 w-full items-center justify-center rounded-full bg-primary font-ui text-xl font-bold text-white shadow-soft"
          >
            كمل
          </button>
        )}

        {step === 'reward' && (
          <button
            onClick={backToMap}
            className="press flex h-16 w-full items-center justify-center rounded-full bg-primary font-ui text-xl font-bold text-white shadow-soft"
          >
            خلصنا
          </button>
        )}
      </footer>
    </div>
  );
}
