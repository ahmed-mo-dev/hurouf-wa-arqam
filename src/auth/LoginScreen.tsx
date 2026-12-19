import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, KeyRound } from 'lucide-react';
import { sendLoginCode, verifyLoginCode } from '@/lib/db';
import { useAuth } from '@/auth/AuthProvider';
import { Button, ErrorNote } from '@/components/ui';
import { ar } from '@/i18n/ar';

export function LoginScreen() {
  const navigate = useNavigate();
  const { session } = useAuth();
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (session) navigate('/app', { replace: true });
  }, [session, navigate]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [cooldown]);

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const requestCode = async () => {
    setError(null);
    if (!emailOk) {
      setError(ar.loginInvalidEmail);
      return;
    }
    setBusy(true);
    try {
      await sendLoginCode(email.trim());
      setStep('code');
      setCooldown(45);
    } catch (e) {
      const msg = String((e as Error)?.message ?? '');
      setError(/rate|security purposes|too many/i.test(msg) ? ar.loginRateLimited : ar.loginError);
    } finally {
      setBusy(false);
    }
  };

  const submitCode = async () => {
    setError(null);
    const digits = code.replace(/\D/g, '');
    if (digits.length < 6) {
      setError(ar.loginCodeWrong);
      return;
    }
    setBusy(true);
    try {
      await verifyLoginCode(email.trim(), digits);
      navigate('/app', { replace: true });
    } catch {
      setError(ar.loginCodeWrong);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-6">
      <div className="w-full max-w-sm rounded-card bg-card p-8 text-center shadow-soft">
        <h1 className="font-naskh text-4xl font-bold text-navy">{ar.appName}</h1>
        <p className="mt-4 font-ui text-base leading-relaxed text-muted">
          {step === 'email' ? ar.loginSubtitle : ar.loginCodeSent}
        </p>

        {step === 'email' ? (
          <>
            <label className="mt-6 block text-right font-ui text-sm font-medium text-muted" htmlFor="login-email">
              {ar.loginEmailLabel}
            </label>
            <input
              id="login-email"
              dir="ltr"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="mt-2 w-full rounded-2xl border border-sand bg-white px-4 py-4 text-center font-ui text-lg text-navy outline-none focus:border-primary"
            />
            <Button
              onClick={requestCode}
              disabled={busy}
              className="mt-6 flex h-14 w-full items-center justify-center gap-3 text-lg"
            >
              <Mail className="h-6 w-6" />
              {ar.loginSendCode}
            </Button>
          </>
        ) : (
          <>
            <label className="mt-6 block text-right font-ui text-sm font-medium text-muted" htmlFor="login-code">
              {ar.loginCodeLabel}
            </label>
            <input
              id="login-code"
              dir="ltr"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              placeholder="000000"
              className="mt-2 w-full rounded-2xl border border-sand bg-white px-4 py-4 text-center font-ui text-2xl tracking-[0.4em] text-navy outline-none focus:border-primary"
            />
            <Button
              onClick={submitCode}
              disabled={busy}
              className="mt-6 flex h-14 w-full items-center justify-center gap-3 text-lg"
            >
              <KeyRound className="h-6 w-6" />
              {ar.loginVerify}
            </Button>
            <div className="mt-4 flex items-center justify-between font-ui text-sm">
              <button
                type="button"
                onClick={() => {
                  setStep('email');
                  setCode('');
                  setError(null);
                }}
                className="text-muted underline"
              >
                {ar.loginChangeEmail}
              </button>
              <button
                type="button"
                onClick={requestCode}
                disabled={busy || cooldown > 0}
                className="text-primary underline disabled:text-muted disabled:no-underline"
              >
                {cooldown > 0 ? `${ar.loginResend} (${cooldown})` : ar.loginResend}
              </button>
            </div>
            <p className="mt-4 font-ui text-xs leading-relaxed text-muted">{ar.loginLinkNote}</p>
          </>
        )}

        <div className="mt-4">
          <ErrorNote message={error} />
        </div>
      </div>
    </div>
  );
}
