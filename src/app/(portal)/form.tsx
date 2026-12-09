'use client';
import { useActionState } from 'react';
import Link from 'next/link';
import type { FormState } from '@/modules/platform/auth/actions';

export type Field = { name: string; type: string; label: string; autoComplete?: string; hint?: string };
type Props = {
  action: (s: FormState, f: FormData) => Promise<FormState>;
  fields: Field[];
  submit: string;
  hidden?: Record<string, string>;
  messages: Record<string, string>; // сервер талаас орчуулсан (error түлхүүр → текст)
  doneText?: string;
  doneLink?: { href: string; label: string };
};

export function AuthForm({ action, fields, submit, hidden = {}, messages, doneText, doneLink }: Props) {
  const [state, formAction, pending] = useActionState(action, undefined);
  if (state?.done && doneText) {
    return (
      <div>
        <p role="status">{doneText}</p>
        {doneLink && <Link href={doneLink.href}>{doneLink.label}</Link>}
      </div>
    );
  }
  return (
    <form action={formAction} style={{ display: 'grid', gap: 16 }}>
      {Object.entries(hidden).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      {fields.map((f) => (
        <label key={f.name} style={{ display: 'grid', gap: 4 }}>
          <span>{f.label}</span>
          <input name={f.name} type={f.type} defaultValue={f.type === 'email' ? state?.email : undefined} required autoComplete={f.autoComplete} style={{ padding: '10px 12px', border: '1px solid var(--border)', borderRadius: 6, font: 'inherit' }} />
          {f.hint && <small style={{ color: 'var(--muted)' }}>{f.hint}</small>}
        </label>
      ))}
      {state?.error && <p role="alert" style={{ color: '#b3261e', margin: 0 }}>{messages[state.error] ?? state.error}</p>}
      <button type="submit" disabled={pending} style={{ padding: '10px 16px', background: 'var(--brand)', color: '#fff', border: 0, borderRadius: 6, font: 'inherit', cursor: 'pointer' }}>
        {submit}
      </button>
    </form>
  );
}
