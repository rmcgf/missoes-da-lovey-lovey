'use client';

import { useActionState } from 'react';
import { ShieldCheck, KeyRound } from 'lucide-react';
import { login, type LoginState } from '@/app/actions';

const initialState: LoginState = {};

export default function LoginForm() {
  const [state, formAction, isPending] = useActionState(login, initialState);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-mission-bg px-6 text-white">
      <div className="w-full max-w-sm space-y-6 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-mission-accent/50 bg-mission-accent/10">
          <ShieldCheck className="h-8 w-8 text-mission-accent" />
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-mission-accent">Acesso restrito</p>
          <h1 className="mt-2 text-2xl font-bold">💝 Missões da Lovey Lovey</h1>
          <p className="mt-1 text-sm text-white/50">Digite o código de acesso para iniciar a missão.</p>
        </div>

        <form action={formAction} className="space-y-3">
          <div className="relative">
            <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
            <input
              type="password"
              name="passcode"
              autoFocus
              required
              placeholder="Código de acesso"
              className="w-full rounded-xl border border-mission-border bg-mission-panel py-3 pl-10 pr-3 text-white outline-none focus:border-mission-accent"
            />
          </div>
          {state.error && <p className="text-sm text-mission-accent2">{state.error}</p>}
          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-xl bg-mission-accent py-3 font-semibold text-black disabled:opacity-60"
          >
            {isPending ? 'Verificando...' : 'Entrar na missão'}
          </button>
        </form>
      </div>
    </main>
  );
}
