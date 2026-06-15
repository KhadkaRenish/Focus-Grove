"use client";

import { AlertTriangle } from "lucide-react";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="grid min-h-screen place-items-center bg-mist p-6 text-ink dark:bg-[#111713] dark:text-mist">
      <section className="glass-card max-w-lg p-8 text-center">
        <AlertTriangle className="mx-auto text-amberleaf" size={34} />
        <h1 className="mt-5 text-3xl font-semibold">Something interrupted the grove.</h1>
        <p className="mt-3 text-ink/62 dark:text-mist/62">The app is still here. Try reloading this view and your local data will stay on this device.</p>
        <button className="primary-button mt-6" onClick={reset}>Try again</button>
      </section>
    </main>
  );
}
