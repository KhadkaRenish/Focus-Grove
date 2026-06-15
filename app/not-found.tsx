import Link from "next/link";
import { Sprout } from "lucide-react";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-mist p-6 text-ink dark:bg-[#111713] dark:text-mist">
      <section className="glass-card max-w-lg p-8 text-center">
        <Sprout className="mx-auto text-moss" size={38} />
        <h1 className="mt-5 text-3xl font-semibold">This path has not grown yet.</h1>
        <p className="mt-3 text-ink/62 dark:text-mist/62">Head back to the dashboard and keep your focus forest moving.</p>
        <Link className="primary-button mt-6" href="/dashboard">Go to dashboard</Link>
      </section>
    </main>
  );
}
