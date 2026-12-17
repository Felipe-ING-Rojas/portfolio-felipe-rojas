import {
  ArrowRight,
  Cpu,
  FileText,
  Github,
  Linkedin,
  MapPin,
  Network,
  ShieldCheck,
} from 'lucide-react';
import HeroScene from './HeroScene.jsx';

export default function Hero({ profile }) {
  return (
    <section
      id="inicio"
      className="relative flex min-h-[calc(100vh-4rem)] items-center overflow-hidden border-b border-zinc-800/80 bg-[#09090b]"
    >
      {/* Background subtle engineering grid + 3D network topology */}
      <div className="bg-tech-grid absolute inset-0 opacity-35" aria-hidden="true" />
      <HeroScene />

      {/* Gradient vignette for crisp readability */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#09090b] via-[#09090b]/85 to-[#09090b]/35"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090b] via-transparent to-[#09090b]/40"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 font-mono text-xs text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{profile.location} · Continuidad Operativa TI</span>
          </div>

          <h1 className="mt-6 text-4xl font-bold tracking-tight text-zinc-50 sm:text-5xl lg:text-6xl leading-[1.08]">
            {profile.name}
          </h1>

          <p className="mt-4 font-mono text-base font-medium text-cyan-400 sm:text-lg">
            {profile.title}
          </p>

          <p className="mt-6 text-base leading-relaxed text-zinc-300 sm:text-lg">
            {profile.summary}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <a
              href="#contacto"
              className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-cyan-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090b]"
            >
              Contactar
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <a
              href="/cv.html"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900/90 px-5 py-3 text-sm font-medium text-zinc-100 transition-colors hover:border-cyan-500/50 hover:bg-zinc-800/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
            >
              <FileText className="h-4 w-4 text-cyan-400" aria-hidden="true" />
              Ver / Descargar CV
            </a>

            <a
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Perfil de GitHub de Felipe Rojas"
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/70 px-4 py-3 text-sm font-medium text-zinc-300 transition-colors hover:border-zinc-600 hover:text-zinc-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
            >
              <Github className="h-4 w-4" aria-hidden="true" />
              GitHub
            </a>

            <a
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Perfil de LinkedIn de Felipe Rojas"
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/70 px-4 py-3 text-sm font-medium text-zinc-300 transition-colors hover:border-zinc-600 hover:text-zinc-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
            >
              <Linkedin className="h-4 w-4" aria-hidden="true" />
              LinkedIn
            </a>
          </div>
        </div>

        {/* Technical specialization bar */}
        <div className="mt-16 grid grid-cols-1 gap-3 border-t border-zinc-800/80 pt-8 sm:grid-cols-3">
          <div className="flex items-start gap-3 rounded-xl border border-zinc-800/70 bg-zinc-900/50 p-4 backdrop-blur-sm">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-cyan-500/25 bg-cyan-500/10 text-cyan-400">
              <Network className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-zinc-400">
                Conectividad
              </p>
              <p className="mt-1 text-sm font-medium text-zinc-100">
                Redes, Enlaces PtP & Starlink
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-zinc-800/70 bg-zinc-900/50 p-4 backdrop-blur-sm">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-emerald-500/25 bg-emerald-500/10 text-emerald-400">
              <Cpu className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-zinc-400">
                Infraestructura
              </p>
              <p className="mt-1 text-sm font-medium text-zinc-100">
                Soporte de Hardware & Sistemas
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-zinc-800/70 bg-zinc-900/50 p-4 backdrop-blur-sm">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-cyan-500/25 bg-cyan-500/10 text-cyan-400">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-zinc-400">
                Gobernanza & QA
              </p>
              <p className="mt-1 text-sm font-medium text-zinc-100">
                Seguridad, IA (AIGPC™) & Backend
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
