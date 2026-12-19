import { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { Card } from '@/components/ui';
import { ar } from '@/i18n/ar';

export function JoinCodeCard({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Card className="p-6 text-center">
      <h2 className="font-ui text-lg font-bold text-navy">{ar.joinCodeTitle}</h2>
      <p dir="ltr" className="mt-3 font-ui text-5xl font-bold tracking-[0.3em] text-primary">
        {code}
      </p>
      <button
        onClick={copy}
        className="mt-4 inline-flex items-center gap-2 rounded-full bg-tint px-5 py-2 font-ui font-bold text-navy transition active:scale-95"
      >
        {copied ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
        {copied ? ar.copied : ar.copy}
      </button>
    </Card>
  );
}
