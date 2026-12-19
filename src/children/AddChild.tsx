import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addChild } from '@/lib/db';
import { useAuth } from '@/auth/AuthProvider';
import { Button, Card, ErrorNote } from '@/components/ui';
import { ar } from '@/i18n/ar';

export function AddChild() {
  const { parent } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [birthYear, setBirthYear] = useState(new Date().getFullYear() - 3);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const thisYear = new Date().getFullYear();

  const submit = async () => {
    if (!parent) return;
    if (!name.trim()) {
      setError(ar.nameRequired);
      return;
    }
    if (!Number.isFinite(birthYear) || birthYear < 2000 || birthYear > thisYear) {
      setError(ar.birthYearInvalid);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await addChild(parent.id, name.trim(), birthYear, null);
      navigate('/app', { replace: true });
    } catch {
      setError(ar.genericError);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto min-h-screen max-w-sm bg-cream px-6 py-8">
      <h1 className="font-naskh text-3xl font-bold text-navy">{ar.addChildTitle}</h1>
      <Card className="mt-6 p-6">
        <label className="block font-ui font-bold text-navy" htmlFor="child-name">
          {ar.childNameLabel}
        </label>
        <input
          id="child-name"
          dir="rtl"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-2 w-full rounded-2xl border border-sand bg-white px-4 py-3 font-ui text-navy outline-none focus:border-primary"
        />
        <label className="mt-4 block font-ui font-bold text-navy" htmlFor="child-year">
          {ar.birthYearLabel}
        </label>
        <input
          id="child-year"
          type="number"
          inputMode="numeric"
          min={2000}
          max={thisYear}
          value={birthYear}
          onChange={(e) => setBirthYear(Number(e.target.value))}
          className="mt-2 w-full rounded-2xl border border-sand bg-white px-4 py-3 font-ui text-navy outline-none focus:border-primary"
        />
        <p className="mt-3 font-ui text-sm text-muted">{ar.photoLaterHint}</p>
        <div className="mt-6 flex gap-3">
          <Button onClick={submit} disabled={busy} className="h-12 flex-1">
            {ar.save}
          </Button>
          <Button onClick={() => navigate('/app')} variant="secondary" className="h-12 flex-1">
            {ar.cancel}
          </Button>
        </div>
        <div className="mt-4">
          <ErrorNote message={error} />
        </div>
      </Card>
    </div>
  );
}
