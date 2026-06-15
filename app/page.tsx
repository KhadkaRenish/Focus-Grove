import Link from "next/link";
import { ArrowRight, BarChart3, Bell, CloudRain, Leaf, Shield, Sprout, Timer } from "lucide-react";
import { MotionDiv, MotionSection } from "@/components/Motion";
import { TreeArt } from "@/components/TreeArt";

const features = [
  { title: "Task-based Pomodoro", icon: Timer, text: "Every timer begins with a clear task so your forest tells the story of real work." },
  { title: "Growing Tree Timer", icon: Sprout, text: "Watch a living preview mature as your focus deepens." },
  { title: "Personal Focus Forest", icon: Leaf, text: "Completed sessions become named trees with rich details." },
  { title: "Focus Analytics", icon: BarChart3, text: "See minutes, streaks, completion rates, and patterns at a glance." },
  { title: "Strict Focus Mode", icon: Shield, text: "Protect deep work with tab-leave detection and gentle accountability." },
  { title: "Ambient Sounds", icon: CloudRain, text: "Shape a calm session with rain, forest, cafe, river, wind, or white noise." }
];

export default function LandingPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-mist text-ink">
      <section className="relative min-h-[92vh] px-6 py-6">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(120,165,90,.28),transparent_32%),linear-gradient(135deg,#edf6f0_0%,#f7fbf5_55%,#e8f0ea_100%)]" />
        <nav className="relative z-10 mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="flex items-center gap-3 text-lg font-semibold">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-moss text-white">
              <Leaf size={19} />
            </span>
            Focus Grove
          </Link>
          <Link href="/dashboard" className="secondary-button hidden sm:inline-flex">
            Start Focusing
          </Link>
        </nav>
        <div className="relative z-10 mx-auto grid min-h-[76vh] max-w-7xl items-center gap-10 py-10 lg:grid-cols-[1.05fr_.95fr]">
          <MotionDiv initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <p className="mb-5 inline-flex rounded-full border border-moss/20 bg-white/60 px-4 py-2 text-sm font-medium text-moss">Pomodoro focus forest</p>
            <h1 className="max-w-4xl text-5xl font-bold leading-[1.04] tracking-normal md:text-7xl">Grow your focus, one task at a time</h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-ink/68">Start a Pomodoro, protect your focus, and turn every completed task into a living tree.</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/timer" className="primary-button">
                Start Focusing <ArrowRight size={18} />
              </Link>
              <Link href="/dashboard" className="secondary-button">View Dashboard</Link>
            </div>
          </MotionDiv>
          <MotionDiv initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.1 }} className="rounded-lg border border-white/80 bg-white/55 p-6 shadow-soft backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-ink/55">Live growth preview</p>
                <h2 className="mt-1 text-2xl font-semibold">Sakura focus session</h2>
              </div>
              <Bell className="text-moss" />
            </div>
            <div className="mt-6 rounded-lg bg-gradient-to-b from-[#f5fbf7] to-[#dceadf] p-8">
              <TreeArt type="Sakura" progress={92} />
            </div>
            <div className="mt-5 h-3 overflow-hidden rounded-full bg-moss/15">
              <MotionDiv className="h-full rounded-full bg-moss" initial={{ width: "18%" }} animate={{ width: "92%" }} transition={{ duration: 3, repeat: Infinity, repeatType: "reverse" }} />
            </div>
          </MotionDiv>
        </div>
      </section>
      <MotionSection initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mx-auto grid max-w-7xl gap-4 px-6 pb-20 md:grid-cols-2 lg:grid-cols-3">
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <div key={feature.title} className="rounded-lg border border-white/70 bg-white/72 p-6 shadow-soft">
              <Icon className="text-moss" size={24} />
              <h3 className="mt-5 text-xl font-semibold">{feature.title}</h3>
              <p className="mt-3 leading-7 text-ink/62">{feature.text}</p>
            </div>
          );
        })}
      </MotionSection>
    </main>
  );
}
