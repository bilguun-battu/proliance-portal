'use server';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { pool } from '../db';
import { authenticate, requestReset, setPasswordWithToken } from './service';
import { createSession, destroySession } from './session';
import { sendAuthLink } from './mail';

export type FormState = { error?: string; done?: boolean; email?: string } | undefined;

const Login = z.object({ email: z.string().min(1).max(254), password: z.string().min(1).max(200) });

export async function loginAction(_: FormState, form: FormData): Promise<FormState> {
  const parsed = Login.safeParse({ email: form.get('email'), password: form.get('password') });
  if (!parsed.success) return { error: 'auth.error.invalid' };
  const r = await authenticate(pool, parsed.data.email, parsed.data.password);
  if (!r.ok) return { error: r.reason === 'locked' ? 'auth.error.locked' : 'auth.error.invalid', email: parsed.data.email }; // имэйлийг формд үлдээнэ
  await createSession(r.userId);
  redirect('/portal');
}

export async function logoutAction() {
  await destroySession();
  redirect('/login');
}

export async function forgotAction(_: FormState, form: FormData): Promise<FormState> {
  const email = z.string().min(1).max(254).safeParse(form.get('email'));
  if (email.success) {
    const r = await requestReset(pool, email.data);
    if (r) await sendAuthLink(email.data.trim().toLowerCase(), 'reset', `${process.env.APP_URL ?? ''}/set-password?token=${r.token}`);
  }
  return { done: true }; // бүртгэлтэй эсэхийг задруулахгүй
}

export async function setPasswordAction(_: FormState, form: FormData): Promise<FormState> {
  const p = z.object({ token: z.string().min(10).max(200), password: z.string().min(1).max(200) }).safeParse({
    token: form.get('token'),
    password: form.get('password'),
  });
  if (!p.success) return { error: 'auth.error.token' };
  const r = await setPasswordWithToken(pool, p.data.token, p.data.password);
  return r.ok ? { done: true } : { error: `auth.error.${r.reason}` };
}
