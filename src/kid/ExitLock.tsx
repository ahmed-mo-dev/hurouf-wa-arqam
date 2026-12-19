import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Lock, DoorOpen } from 'lucide-react';
import { getChildMode, getExitPinHash, setChildMode } from '@/lib/db';
import { useAuth } from '@/auth/AuthProvider';
import { Button, ErrorNote, Loading } from '@/components/ui';
import { ar } from '@/i18n/ar';

async function hashPin(pin: string, accountId: string): Promise<string> {
  const data = new TextEncoder().encode(pin + accountId);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function ExitLock() {
  const { childId } = useParams<{ childId: string }>();
  const navigate = useNavigate();
  const { session } = useAuth();
  const [state, setState] = useState<'checking' | 'noPin' | 'hasPin'>('checking');
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [tries, setTries] = useState(0);
  const [waiting, setWaiting] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!childId) return;
    let alive = true;
    getExitPinHash(childId)
      .then((hash) => {
        if (alive) setState(hash ? 'hasPin' : 'noPin');
      })
      .catch(() => {
        // Never trap a parent behind a lookup that failed.
        if (alive) setState('noPin');
      });
    return () => {
      alive = false;
    };
  }, [childId]);

  const leave = async () => {
    if (!childId) return;
    setBusy(true);
    try {
      await setChildMode(childId, false);
      // Read it back: leaving child mode must not depend on a write that
      // silently did not land, or the parent stays locked in.
      if (await getChildMode(childId)) {
        await setChildMode(childId, false);
      }
    } catch (e) {
      console.error('leaving child mode failed', e);
    }
    navigate('/app', { replace: true });
  };

  const submit = async () => {
    if (!childId || !session?.user) return;
    if (pin.length !== 4) {
      setError(ar.pinTooShort);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const stored = await getExitPinHash(childId);
      if (!stored) {
        await leave();
        return;
      }
      const hashed = await hashPin(pin, session.user.id);
      if (stored === hashed) {
        await leave();
      } else {
        const next = tries + 1;
        setTries(next);
        if (next >= 3) {
          setWaiting(true);
          setTimeout(() => {
            setWaiting(false);
            setTries(0);
          }, 30_000);
          setError(ar.pinWait);
        } else {
          setError(`${ar.pinWrong} — ${ar.wrongPinAttempts}: ${3 - next}`);
        }
      }
    } catch {
      setError(ar.genericError);
    } finally {
      setBusy(false);
      setPin('');
    }
  };

  if (state === 'checking') return <Loading />;

  return (
    <div dir="rtl" className="flex min-h-screen flex-col items-center justify-center bg-cream px-6">
      <div className="w-full max-w-sm rounded-card bg-card p-8 text-center shadow-soft">
        {state === 'noPin' ? (
          <>
            <DoorOpen className="mx-auto h-12 w-12 text-primary" />
            <p className="mt-4 font-ui text-lg font-bold text-navy">{ar.exitNoPinTitle}</p>
            <p className="mt-2 font-ui text-sm leading-relaxed text-muted">{ar.exitNoPinNote}</p>
            <Button onClick={leave} disabled={busy} className="mt-6 h-16 w-full text-lg">
              {ar.backToParent}
            </Button>
          </>
        ) : (
          <>
            <Lock className="mx-auto h-12 w-12 text-primary" />
            <p className="mt-3 font-ui text-base font-bold text-navy">{ar.exitPinTitle}</p>
            <input
              dir="ltr"
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pin}
              disabled={waiting || busy}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
              className="mt-5 w-full rounded-2xl border border-sand bg-white px-4 py-4 text-center font-ui text-2xl tracking-[0.5em] text-navy outline-none focus:border-primary"
              placeholder="••••"
            />
            <Button onClick={submit} disabled={waiting || busy} className="mt-4 h-14 w-full text-lg">
              {ar.backToParent}
            </Button>
            <div className="mt-4">
              <ErrorNote message={error} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
