import { HomeThreeDotMenu } from "@/components/HomeThreeDotMenu";
import { EduTrackLogo } from "@/components/EduTrackLogo";
import Link from "next/link";
import HomeModulesShowcase from "@/components/HomeModulesShowcase";

const FEATURE_CARDS = [
  {
    title: "Connected Academics",
    description:
      "Access semester courses (Sem 1–8), 8-period timetables, academic calendars, and exam schedules from one dashboard.",
    image:
      "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1000&q=80",
    alt: "University students collaborating with laptops",
  },
  {
    title: "Automated Fee & Records Vault",
    description:
      "Streamlined 2-semester fee tracking, receipt scanning, quota & first-graduate handling, and digital documents.",
    image:
      "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=1000&q=80",
    alt: "Modern university library interior",
  },
  {
    title: "Faculty & Admin Workflows",
    description:
      "Class advisor coordination, department queries, marks entry, and instant role-based notifications.",
    image:
      "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1000&q=80",
    alt: "Professor lecturing in a university classroom",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      {/* Hero Section with Blended Campus Stock Image */}
      <section className="relative overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1920&q=80"
          alt="University campus architecture"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950/90 via-indigo-950/75 to-slate-900/90" />

        <div className="relative z-20 mx-auto max-w-6xl px-6 py-20 sm:py-28">
          <div className="flex items-center justify-between mb-16">
            <div className="relative z-30 pointer-events-auto flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-indigo-500/25 border border-indigo-400/40 flex items-center justify-center font-bold text-sm text-indigo-100">
                CP
              </div>
              <div>
                <div className="text-base font-bold tracking-tight">EduTrack</div>
                <div className="text-xs text-indigo-200/80">2026-27 Academic Portal</div>
              </div>
            </div>

            <HomeThreeDotMenu />
          </div>

          <div className="max-w-2xl space-y-6">
            <span className="inline-block rounded-full border border-indigo-300/30 bg-indigo-500/20 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-200 backdrop-blur-md">
              Unified Campus ERP
            </span>
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Everything your campus needs in one modern portal.
            </h1>
            <p className="text-base text-slate-200/90 leading-relaxed sm:text-lg">
              Built for students, faculty, and administrators across AI&amp;DS, CSE, IT, ECE, EEE, FT,
              Civil, Mechanical, and MBA departments.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/login"
                className="edutrack-tactile rounded-xl bg-white px-6 py-3 text-sm font-semibold text-slate-950 shadow-lg transition hover:bg-slate-100"
              >
                Get Started →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Cards with Stock Photography */}
      <section id="campus-modules" className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {FEATURE_CARDS.map((card) => (
            <div
              key={card.title}
              className="edutrack-tactile group overflow-hidden rounded-2xl border border-white/10 bg-slate-900/80 backdrop-blur-sm transition hover:border-indigo-400/40"
            >
              <div className="relative h-48 overflow-hidden">
                <img
                  src={card.image}
                  alt={card.alt}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
              </div>
              <div className="space-y-2 p-5">
                <h2 className="text-lg font-bold text-white">{card.title}</h2>
                <p className="text-sm leading-relaxed text-slate-300">{card.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
          <HomeModulesShowcase />
    </main>
  );
}