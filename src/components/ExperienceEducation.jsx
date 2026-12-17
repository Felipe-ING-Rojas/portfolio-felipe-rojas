import {
  Briefcase,
  Cpu,
  GraduationCap,
  MapPin,
  Network,
  Wrench,
} from 'lucide-react';

const SKILL_ICONS = {
  'skill-networks': Network,
  'skill-hardware': Cpu,
  'skill-tools': Wrench,
};

export default function ExperienceEducation({
  experience = [],
  education = [],
  skills = [],
}) {
  return (
    <section id="trayectoria" className="border-b border-zinc-800/80 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-cyan-400">
            03 // Trayectoria y Competencias
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-zinc-50 sm:text-3xl">
            Experiencia Laboral, Formación y Stack Técnico
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-zinc-400 sm:text-base">
            Experiencia en terreno en telecomunicaciones e infraestructura crítica, combinada con
            formación en ingeniería informática y desarrollo backend.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Experience Timeline */}
          <div className="lg:col-span-7">
            <div className="mb-6 flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-400">
                <Briefcase className="h-4 w-4" aria-hidden="true" />
              </span>
              <h3 className="text-lg font-semibold text-zinc-100">Experiencia Laboral</h3>
            </div>

            <div className="relative space-y-6 border-l border-zinc-800 pl-6">
              {experience.map((job) => (
                <article
                  key={job.id}
                  className="relative rounded-2xl border border-zinc-800 bg-[#111114] p-6 transition-colors hover:border-zinc-700"
                >
                  <span
                    className={`absolute -left-[31px] top-7 h-3 w-3 rounded-full border-2 border-[#09090b] ${
                      job.current
                        ? 'bg-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.8)]'
                        : 'bg-cyan-400'
                    }`}
                    aria-hidden="true"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs text-cyan-400">{job.period}</span>
                    {job.current && (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] text-emerald-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        Actual
                      </span>
                    )}
                  </div>

                  <h4 className="mt-2 text-base font-semibold text-zinc-100 sm:text-lg">
                    {job.role}
                  </h4>

                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-zinc-400">
                    <span className="font-medium text-zinc-300">{job.company}</span>
                    <span className="inline-flex items-center gap-1 text-xs text-zinc-500">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      {job.location}
                    </span>
                  </div>

                  {job.summary && (
                    <p className="mt-3 text-sm leading-relaxed text-zinc-400">{job.summary}</p>
                  )}

                  {Array.isArray(job.highlights) && job.highlights.length > 0 && (
                    <ul className="mt-4 space-y-2 text-sm text-zinc-300">
                      {job.highlights.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400/80"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {Array.isArray(job.tags) && job.tags.length > 0 && (
                    <div className="mt-5 flex flex-wrap gap-1.5">
                      {job.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md border border-zinc-800 bg-zinc-900/90 px-2.5 py-1 font-mono text-[11px] text-zinc-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>

          {/* Education Timeline */}
          <div className="lg:col-span-5">
            <div className="mb-6 flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                <GraduationCap className="h-4 w-4" aria-hidden="true" />
              </span>
              <h3 className="text-lg font-semibold text-zinc-100">Educación</h3>
            </div>

            <div className="relative space-y-6 border-l border-zinc-800 pl-6">
              {education.map((edu) => (
                <article
                  key={edu.id}
                  className="relative rounded-2xl border border-zinc-800 bg-[#111114] p-6 transition-colors hover:border-zinc-700"
                >
                  <span
                    className="absolute -left-[31px] top-7 h-3 w-3 rounded-full border-2 border-[#09090b] bg-emerald-400"
                    aria-hidden="true"
                  />
                  <span className="font-mono text-xs text-emerald-400">{edu.period}</span>
                  <h4 className="mt-2 text-base font-semibold text-zinc-100">{edu.degree}</h4>
                  <p className="mt-1 text-sm font-medium text-zinc-300">{edu.institution}</p>
                  {edu.details && (
                    <p className="mt-3 text-sm leading-relaxed text-zinc-400">{edu.details}</p>
                  )}
                </article>
              ))}
            </div>
          </div>
        </div>

        {/* Structured Skills Matrix */}
        <div className="mt-14 pt-12 border-t border-zinc-800/80">
          <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <h3 className="text-lg font-semibold text-zinc-100">Matriz de Habilidades Técnicas</h3>
            <span className="font-mono text-xs text-zinc-500">
              {skills.length} áreas operacionales
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {skills.map((group) => {
              const Icon = SKILL_ICONS[group.id] || Cpu;
              const isEmerald = group.accent === 'emerald';
              return (
                <div
                  key={group.id}
                  className="rounded-2xl border border-zinc-800 bg-[#111114] p-6 transition-colors hover:border-zinc-700"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                        isEmerald
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                          : 'border-cyan-500/30 bg-cyan-500/10 text-cyan-400'
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <h4 className="text-sm font-semibold text-zinc-100">{group.group}</h4>
                  </div>

                  <ul className="mt-5 flex flex-wrap gap-2">
                    {group.items.map((item) => (
                      <li
                        key={item}
                        className="rounded-lg border border-zinc-800 bg-zinc-900/80 px-2.5 py-1.5 text-xs text-zinc-300"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
