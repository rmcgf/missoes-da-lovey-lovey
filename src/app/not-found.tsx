import Link from 'next/link';
import { Radio } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-mission-bg px-6 text-center text-white">
      <Radio className="h-10 w-10 text-white/30" />
      <h1 className="mt-4 text-xl font-bold">Sinal perdido</h1>
      <p className="mt-2 text-sm text-white/50">Essa página não existe na Missões da Lovey Lovey.</p>
      <Link href="/" className="mt-6 text-sm font-semibold text-mission-accent underline underline-offset-2">
        Voltar para a base
      </Link>
    </main>
  );
}
