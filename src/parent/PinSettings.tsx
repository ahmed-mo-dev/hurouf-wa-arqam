import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { getExitPinHash, setExitPinHash, setChildMode } from '@/lib/db';
import { useAuth } from '@/auth/AuthProvider';
import { Button, Card, ErrorNote } from '@/components/ui';
import { ar } from '@/i18n/ar';

async function hashPin(pin: string, accountId: string): Promise<string> {
  const data = new TextEncoder().encode(pin + accountId);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function PinSettings({ childId }: { childId: string }) {
  const { session } = useAuth();
  const navigate = useNavigate();
  const [pin, setPin] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!session?.user) return;
    if (pin.length !== 4) {
      setError(ar.pinTooShort);
      return;
    }
    if (pin !== confirm) {
      setError(ar.pinMismatch);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const hashed = await hashPin(pin, session.user.id);
      await setExitPinHash(childId, hashed);
      setSaved(true);
      setPin('');
      setConfirm('');
    } catch {
      setError(ar.genericError);
    } finally {
      setBusy(false);
    }
  };

  const enterKidMode = async () => {
    const stored = await getExitPinHash(childId);
    if (!stored) {
      setError(ar.pinNotSet);
      return;
    }
    await setChildMode(childId, true);
    navigate(`/app/kid/${childId}`, { replace: true });
  };

  return (
    <Card className="mx-auto w-full max-w-sm p-6">
      <div className="flex items-center gap-3">
        <Lock className="h-6 w-6 text-primary" />
        <h2 className="font-ui text-xl font-bold text-navy">{ar.pinTitleSet}</h2>
      </div>
      <p className="mt-2 font-ui text-sm text-muted">{ar.pinProtectLine}</p>
      <p className="mt-1 font-ui text-sm text-muted">{ar.exitHoldHint}</p>
      <div className="mt-4 flex items-center gap-2 font-ui text-sm">
        {saved ? (
          <span className="text-primary">{ar.pinSaved}</span>
        ) : (
          <span className="text-muted">{ar.pinNotSet}</span>
        )}
      </div>
      <label className="mt-4 block font-ui font-bold text-navy">{ar.pinLabel}</label>
      <input
        dir="ltr"
        type="password"
        inputMode="numeric"
        maxLength={4}
        value={pin}
        onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
        className="mt-2 w-full rounded-2xl border border-sand bg-white px-4 py-3 text-center font-ui text-xl tracking-[0.5em] text-navy outline-none focus:border-primary"
        placeholder="••••"
      />
      <label className="mt-4 block font-ui font-bold text-navy">{ar.pinConfirmLabel}</label>
      <input
        dir="ltr"
        type="password"
        inputMode="numeric"
        maxLength={4}
        value={confirm}
        onChange={(e) => setConfirm(e.target.value.replace(/\D/g, ''))}
        className="mt-2 w-full rounded-2xl border border-sand bg-white px-4 py-3 text-center font-ui text-xl tracking-[0.5em] text-navy outline-none focus:border-primary"
        placeholder="••••"
      />
      <Button onClick={submit} disabled={busy} className="mt-6 h-12 w-full">
        {ar.save}
      </Button>
      <Button onClick={enterKidMode} variant="orange" className="mt-3 h-12 w-full">
        {ar.enterKidMode}
      </Button>
      <div className="mt-4">
        <ErrorNote message={error} />
      </div>
    </Card>
  );
}
