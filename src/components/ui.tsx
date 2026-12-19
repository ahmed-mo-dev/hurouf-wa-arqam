import type { ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'orange';

interface ButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: Variant;
  disabled?: boolean;
  className?: string;
  type?: 'button' | 'submit';
}

const styles: Record<Variant, string> = {
  primary: 'bg-primary text-white',
  secondary: 'bg-tint text-navy',
  orange: 'bg-orange text-white',
};

export function Button({ children, onClick, variant = 'primary', disabled, className = '', type = 'button' }: ButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`rounded-full font-ui font-bold shadow-soft transition active:scale-95 disabled:opacity-50 ${styles[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

interface CardProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className = '' }: CardProps) {
  return (
    <div className={`rounded-card bg-card shadow-soft ${className}`}>{children}</div>
  );
}

export function Loading({ text }: { text?: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-cream">
      <p className="font-ui text-lg text-muted">{text ?? 'لحظة واحدة…'}</p>
    </div>
  );
}

interface ErrorNoteProps {
  message: string | null;
}

export function ErrorNote({ message }: ErrorNoteProps) {
  if (!message) return null;
  return (
    <p className="rounded-2xl bg-orange/15 px-4 py-3 font-ui text-navy" role="alert">
      {message}
    </p>
  );
}
