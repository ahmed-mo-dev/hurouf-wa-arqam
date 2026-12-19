import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Star, Volume2 } from 'lucide-react';
import { getChildById } from '@/lib/db';
import { useProgress } from '@/learning/useProgress';
import { Loading } from '@/components/ui';
import { Mascot, type Mood } from './Mascot';
import { letterName, splitFirstLetter } from './words';
import { LetterBackdrop } from './LetterBackdrop';
import { TraceBoard } from './TraceBoard';
import { burst } from './confetti';
import { sfx, unlockSound } from './sfx';
import { playClip, stopClip } from './audio';
import {
  loadLessonItem,
  stepsFor,
  pickLookalikes,
  pickFormOptions,
  shuffle,
  type LessonItem,
  type LessonStep,
} from './subject';
import './lesson.css';

const FORM_LABEL: Record<string, string> = {
  isolated: 'لوحده',
  initial: 'في الأول',
  medial: 'في النص',
  final: 'في الآخر',
};

function vibrate(pattern: number | number[]) {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    // no haptics on this device
  }
}

export function LessonScreen() {
  const { childId, contentId } = useParams<{ childId: string; contentId: string }>();
  const navigate = useNavigate();
  const { saveAttempt } = useProgress(childId ?? '');

  const [item, setItem] = useState<LessonItem | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [kidName, setKidName] = useState('');
  const [step, setStep] = useState<LessonStep>('meet');
  const [mood, setMood] = useState<Mood>('idle');

  const [meetTap, setMeetTap] = useState(false);
  const [wordTap, setWordTap] = useState(false);
  const [extraLine, setExtraLine] = useState<string | null>(null);
  const [tapCount, setTapCount] = useState(0);
  const [findRight, setFindRight] = useState<number | null>(null);
  const [findWrong, setFindWrong] = useState<number | null>(null);
  const [revealed, setRevealed] = useState<number[]>([]);
  const [formsPhase, setFormsPhase] = useState<'show' | 'ask'>('show');
  const [formRight, setFormRight] = useState<number | null>(null);
  const [formWrong, setFormWrong] = useState<number | null>(null);
  // true when the phone refused to play by itself, so a speaker stays on screen
  const [blocked, setBlocked] = useState(false);

  const confettiRef = useRef<HTMLCanvasElement | null>(null);
  const savedRef = useRef(false);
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
      stopClip();
    },
    [],
  );

  const load = useCallback(async () => {
    if (!contentId) return;
    try {
      const [next, child] = await Promise.all([
        loadLessonItem(contentId),
        childId ? getChildById(childId) : Promise.resolve(null),
      ]);
      setItem(next);
      setKidName((child?.name ?? '').trim());
    } catch (e) {
      console.error('lesson load failed', e);
      setItem(null);
    } finally {
      setLoaded(true);
    }
  }, [contentId, childId]);

  useEffect(() => {
    setLoaded(false);
    void load();
  }, [load]);

  const steps = useMemo(() => (item ? stepsFor(item) : []), [item]);
  const isNumber = item?.subject === 'numbers';
  const thing = isNumber ? 'الرقم' : 'الحرف';

  const findOptions = useMemo(() => {
    if (!item) return [];
    const wrong = pickLookalikes(item, 2).map((s) => ({ glyph: s.glyph, correct: false }));
    return shuffle([{ glyph: item.glyph, correct: true }, ...wrong]);
  }, [item]);

  const formOptions = useMemo(() => (item ? pickFormOptions(item, 'initial', 2) : []), [item]);

  const bubble = useMemo(() => {
    if (extraLine) return extraLine;
    const who = kidName ? ` يا ${kidName}` : '';
    switch (step) {
      case 'meet':
        return `أهلاً${who}! أنا بندق. تعال نتعرف على ${thing} جديد`;
      case 'word': {
        const w = item?.word;
        return w
          ? `الكلمة دي فيها ${thing} ${letterName(item?.key)}… ${w.word}!`
          : '';
      }
      case 'hear':
        return item?.audioUrl ? 'اسمع كويس… وبعدين قولها معايا' : 'قول معايا بصوت عالي… أنا سامعك';
      case 'find':
        return `دوّر على ${thing} زي اللي فوق`;
      case 'forms':
        return 'شوف الحرف بيلبس إزاي في أول الكلمة وفي نصها وفي آخرها';
      case 'trace':
        return 'امشي بصوباعك على الحرف… براحتك';
      case 'reward':
        return `برافو${who}! خلصت الدرس لوحده`;
      default:
        return '';
    }
  }, [step, kidName, thing, item, extraLine]);

  const goStep = (next: LessonStep) => {
    setStep(next);
    setMood('idle');
    setFindWrong(null);
    setFindRight(null);
    setFormWrong(null);
    setFormRight(null);
  };

  const advance = useCallback(() => {
    const i = steps.indexOf(step);
    const next = steps[i + 1];
    if (next) goStep(next);
  }, [steps, step]);

  const backToGrid = () =>
    navigate(`/app/kid/${childId}/play/${isNumber ? 'numbers' : 'letters'}`, { replace: true });

  const resetForNext = () => {
    savedRef.current = false;
    setMeetTap(false);
    setRevealed([]);
    setFormsPhase('show');
    goStep('meet');
  };

  const goNextLetter = () => {
    if (!item?.nextId) return;
    resetForNext();
    navigate(`/app/kid/${childId}/lesson/${item.nextId}`, { replace: true });
  };

  const TAP_LINES = [
    'أنا بندق، صاحبك في الدرس',
    'دوس على الحرف وشوف هيحصل إيه',
    'لو غلطت مفيش مشكلة، جرّب تاني',
    'أنا معاك لحد آخر الحرف',
  ];

  const onMascotTap = () => {
    unlockSound();
    sfx.pop();
    setMood('happy');
    setTapCount((n) => n + 1);
    setExtraLine(TAP_LINES[tapCount % TAP_LINES.length]);
    later(() => {
      setMood('idle');
      setExtraLine(null);
    }, 2200);
  };

  const wordParts = item?.word ? splitFirstLetter(item.word.vocalized) : { head: '', rest: '' };
  const wordHead = wordParts.head;
  const wordRest = wordParts.rest;

  const onWord = () => {
    unlockSound();
    setWordTap(true);
    setMood('happy');
    // The tap is the same tap that will play the recorded word later: when a
    // clip exists the picture speaks, and until then it still answers.
    if (item?.word?.audioUrl) {
      void playClip(item.word.audioUrl).then((ok) => {
        if (!ok) sfx.pop();
      });
    } else {
      sfx.pop();
    }
    later(() => {
      setMood('idle');
      setWordTap(false);
    }, 900);
  };

  const onMeet = () => {
    unlockSound();
    sfx.pop();
    setMeetTap(true);
    setMood('happy');
    later(() => {
      setMood('idle');
      advance();
    }, 820);
  };

  const playAudio = () => {
    unlockSound();
    if (!item?.audioUrl) {
      sfx.pop();
      setMood('talk');
      later(() => setMood('idle'), 1400);
      return;
    }
    setMood('talk');
    void playClip(item.audioUrl).then((ok) => {
      setBlocked(!ok);
      if (!ok) setMood('idle');
    });
    later(() => setMood('idle'), 6500);
  };

  // A child should hear a thing the moment it appears, not after hunting for a
  // button: every step that shows something new speaks on arrival.
  useEffect(() => {
    if (!item) return;
    const url =
      step === 'word'
        ? item.word?.audioUrl ?? null
        : step === 'meet' || step === 'hear' || step === 'forms'
          ? item.audioUrl
          : null;
    if (!url) return;
    setMood('talk');
    void playClip(url, { restart: false }).then((ok) => {
      setBlocked(!ok);
      if (!ok) setMood('idle');
    });
    const id = window.setTimeout(() => setMood('idle'), 6500);
    return () => window.clearTimeout(id);
  }, [step, item]);

  const pick = (
    index: number,
    correct: boolean,
    setRight: (n: number | null) => void,
    setWrong: (n: number | null) => void,
    rightNow: number | null,
  ) => {
    if (rightNow !== null) return;
    unlockSound();
    if (correct) {
      sfx.correct();
      vibrate(24);
      setRight(index);
      setMood('happy');
      later(() => {
        setMood('idle');
        advance();
      }, 900);
    } else {
      sfx.wrong();
      vibrate([12, 40, 12]);
      setWrong(index);
      setMood('sad');
      later(() => {
        setWrong(null);
        setMood('idle');
      }, 620);
    }
  };

  const onTraceDone = () => {
    sfx.correct();
    vibrate(30);
    setMood('cheer');
    later(() => advance(), 1100);
  };

  useEffect(() => {
    if (step !== 'reward' || !item || savedRef.current) return;
    savedRef.current = true;
    sfx.win();
    vibrate([20, 60, 30]);
    if (confettiRef.current) burst(confettiRef.current, { count: 85 });
    const id = window.setTimeout(() => {
      if (confettiRef.current) burst(confettiRef.current, { count: 45 });
    }, 620);
    timers.current.push(id);
    saveAttempt({ contentId: item.id, correct: true, stars: 3, status: 'done' }).catch((e) =>
      console.error('progress save failed', e),
    );
  }, [step, item, saveAttempt]);

  if (!loaded) return <Loading />;

  if (!item) {
    return (
      <div dir="rtl" className="flex min-h-[100dvh] flex-col items-center justify-center gap-6 bg-cream px-6">
        <Mascot mood="sad" size={110} />
        <p className="text-center font-ui text-lg font-bold text-navy">مش لاقي الحرف ده</p>
        <button
          onClick={() => navigate(`/app/kid/${childId}/play/letters`, { replace: true })}
          className="press flex h-14 items-center justify-center rounded-full bg-primary px-8 font-ui text-lg font-bold text-white shadow-soft"
        >
          رجوع للحروف
        </button>
      </div>
    );
  }

  const currentIndex = steps.indexOf(step);
  const bigGlyph = 'font-naskh font-bold leading-none text-navy';

  return (
    <div dir="rtl" className="lesson relative flex min-h-[100dvh] flex-col overflow-hidden bg-cream">
      <LetterBackdrop glyph={item.glyph} showGlyph={step !== 'reward'} />

      <header className="relative flex items-center justify-between px-4 pt-4">
        <button
          onClick={backToGrid}
          aria-label="رجوع"
          className="press flex h-12 w-12 items-center justify-center rounded-full bg-card shadow-soft"
        >
          <ArrowRight className="h-6 w-6 text-navy" />
        </button>

        <div className="flex items-center gap-1.5">
          {steps.map((s, i) => (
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
        <button
          onClick={onMascotTap}
          aria-label="بندق"
          className="press shrink-0 rounded-full"
        >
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
              className={`press flex h-[230px] w-[230px] items-center justify-center rounded-[52px] bg-card shadow-soft ${
                meetTap ? 'anim-pop' : 'anim-glow'
              }`}
            >
              <span className={`${bigGlyph} text-[150px]`}>{item.glyph}</span>
            </button>
            <p className="font-ui text-xl font-bold text-navy/60">دوس على {thing}</p>
            {blocked && item.audioUrl && (
              <button
                onClick={playAudio}
                aria-label="اسمع الصوت"
                className="press flex items-center gap-2 rounded-full bg-orange px-5 py-2.5 font-ui text-base font-bold text-white shadow-soft"
              >
                <Volume2 className="h-5 w-5" />
                اسمع
              </button>
            )}
          </>
        )}

        {step === 'word' && item.word && (
          <>
            <button
              onClick={onWord}
              aria-label={item.word.word}
              className={`press flex h-[230px] w-[230px] items-center justify-center rounded-[52px] bg-card shadow-soft ${
                wordTap ? 'anim-pop' : 'anim-glow'
              }`}
            >
              <img
                src={item.word.art}
                alt={item.word.word}
                draggable={false}
                className="h-[168px] w-[168px]"
              />
            </button>
            <p className="whitespace-nowrap font-naskh text-5xl font-bold leading-none text-navy">
              <span className="text-primary">{wordHead}</span>
              {wordRest}
            </p>
            <p className="font-ui text-lg font-bold text-navy/50">دوس على الصورة</p>
          </>
        )}

        {step === 'hear' && (
          <>
            <div className="flex h-[190px] w-[190px] items-center justify-center rounded-[44px] bg-card shadow-soft">
              <span className={`${bigGlyph} text-[124px] ${mood === 'talk' ? 'anim-pulse' : ''}`}>
                {item.glyph}
              </span>
            </div>

            {item.audioUrl ? (
              <button
                onClick={playAudio}
                aria-label="اسمع الصوت"
                className="press flex h-24 w-24 items-center justify-center rounded-full bg-orange text-white shadow-soft"
              >
                <Volume2 className="h-12 w-12" />
              </button>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <button
                  onClick={playAudio}
                  className="press flex items-center gap-2 rounded-full bg-tint px-7 py-3.5 font-ui text-xl font-bold text-navy shadow-soft"
                >
                  <span>قول معايا</span>
                  <span className="font-naskh text-2xl">{item.glyph}</span>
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
            <div className="flex h-28 w-28 items-center justify-center rounded-[32px] bg-tint shadow-soft">
              <span className={`${bigGlyph} text-6xl`}>{item.glyph}</span>
            </div>
            <div className="grid w-full max-w-sm grid-cols-3 gap-3">
              {findOptions.map((option, i) => (
                <button
                  key={`${option.glyph}-${i}`}
                  onClick={() => pick(i, option.correct, setFindRight, setFindWrong, findRight)}
                  className={`press flex h-32 items-center justify-center rounded-3xl bg-card shadow-soft ring-4 transition ${
                    findRight === i
                      ? 'bg-tint ring-primary'
                      : findWrong === i
                        ? 'bg-orange/20 ring-orange'
                        : 'ring-transparent'
                  }`}
                >
                  <span className={`${bigGlyph} text-6xl`}>{option.glyph}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {step === 'forms' && formsPhase === 'show' && (
          <>
            <p className="text-center font-ui text-base font-bold text-muted">
              دوس على كل شكل وشوف الحرف شكله إيه
            </p>
            <div className="grid w-full max-w-sm grid-cols-2 gap-3">
              {item.forms.map((form, i) => (
                <button
                  key={form.form}
                  onClick={() => {
                    unlockSound();
                    sfx.tap();
                    setRevealed((r) => (r.includes(i) ? r : [...r, i]));
                  }}
                  style={{ animationDelay: `${i * 90}ms` }}
                  className={`anim-pop press flex h-28 flex-col items-center justify-center gap-1 rounded-3xl shadow-soft ring-4 transition ${
                    revealed.includes(i) ? 'bg-tint ring-primary' : 'bg-card ring-transparent'
                  }`}
                >
                  <span className={`${bigGlyph} text-5xl`}>{form.glyph}</span>
                  <span className="font-ui text-xs font-bold text-muted">
                    {FORM_LABEL[form.form] ?? ''}
                  </span>
                </button>
              ))}
            </div>
          </>
        )}

        {step === 'forms' && formsPhase === 'ask' && (
          <>
            <p className="text-center font-ui text-lg font-bold text-navy">
              مين {item.key} في أول الكلمة؟
            </p>
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-tint shadow-soft">
              <span className={`${bigGlyph} text-5xl`}>{item.glyph}</span>
            </div>
            <div className="grid w-full max-w-sm grid-cols-3 gap-3">
              {formOptions.map((option, i) => (
                <button
                  key={`${option.glyph}-${i}`}
                  onClick={() => pick(i, option.correct, setFormRight, setFormWrong, formRight)}
                  className={`press flex h-28 items-center justify-center rounded-3xl bg-card shadow-soft ring-4 transition ${
                    formRight === i
                      ? 'bg-tint ring-primary'
                      : formWrong === i
                        ? 'bg-orange/20 ring-orange'
                        : 'ring-transparent'
                  }`}
                >
                  <span className={`${bigGlyph} text-5xl`}>{option.glyph}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {step === 'trace' && (
          <>
            <TraceBoard glyph={item.glyph} onDone={onTraceDone} />
            <p className="font-ui text-base font-bold text-muted">امشي بصوباعك على الحرف</p>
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
                <span className={`${bigGlyph} text-5xl`}>{item.glyph}</span>
              </div>
            </div>
          </>
        )}
      </main>

      <footer className="relative px-5 pb-16 pt-2">
        {step === 'word' && (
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

        {step === 'forms' && formsPhase === 'show' && (
          <button
            onClick={() => {
              unlockSound();
              sfx.tap();
              setFormsPhase('ask');
            }}
            className="press flex h-16 w-full items-center justify-center rounded-full bg-primary font-ui text-xl font-bold text-white shadow-soft"
          >
            يلا نجرب
          </button>
        )}

        {step === 'reward' && (
          <div className="flex flex-col gap-3">
            {item.nextId && (
              <button
                onClick={goNextLetter}
                className="press flex h-16 w-full items-center justify-center rounded-full bg-primary font-ui text-xl font-bold text-white shadow-soft"
              >
                اللي بعده
              </button>
            )}
            <button
              onClick={backToGrid}
              className="press flex h-14 w-full items-center justify-center rounded-full bg-card font-ui text-lg font-bold text-navy shadow-soft"
            >
              خلصنا
            </button>
          </div>
        )}
      </footer>
    </div>
  );
}
