import { ExternalLink, FolderKanban, Github, Sparkles } from 'lucide-react';

function GeometricHeader({ index }) {
  const isAlt = index % 2 === 1;
  return (
    <div className="relative h-44 w-full overflow-hidden border-b border-zinc-800/80 bg-[#0d0d11]">
      <div className="bg-tech-grid absolute inset-0 opacity-60" aria-hidden="true" />
      <div
        className={`absolute -right-10 -top-10 h-40 w-40 rounded-full blur-2xl ${
          isAlt ? 'bg-emerald-500/15' : 'bg-cyan-500/15'
        }`}
        aria-hidden="true"
      />
      <div
        className={`absolute -bottom-12 left-8 h-32 w-32 rounded-full blur-2xl ${
          isAlt ? 'bg-cyan-500/10' : 'bg-emerald-500/10'
        }`}
        aria-hidden="true"
      />
      <svg
        className="absolute inset-0 h-full w-full opacity-35"
        viewBox="0 0 400 180"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M36 132 L120 72 L212 108 L296 48 L364 88"
          stroke={isAlt ? '#10b981' : '#06b6d4'}
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
        <circle cx="36" cy="132" r="4" fill="#06b6d4" />
        <circle cx="120" cy="72" r="4.5" fill="#10b981" />
        <circle cx="212" cy="108" r="4" fill="#06b6d4" />
        <circle cx="296" cy="48" r="5" fill="#10b981" />
        <circle cx="364" cy="88" r="4" fill="#06b6d4" />
      </svg>
      <div className="absolute bottom-3 left-4 flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-zinc-400">
        <FolderKanban className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
        <span>Caso de Estudio</span>
      </div>
    </div>
  );
}

export default function FeaturedProjects({ projects = [], isLoading, error }) {
  return (
    <section id="proyectos" className="border-b border-zinc-800/80 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-cyan-400">
              01 // Proyectos Destacados
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-zinc-50 sm:text-3xl">
              Casos de Estudio e Implementaciones
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-zinc-400 sm:text-base">
              Selección de desarrollos, arquitectura de servicios y soluciones técnicas sincronizadas
              desde documentación de proyectos.
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-md border border-zinc-800 bg-zinc-900/70 px-3 py-1.5 font-mono text-xs text-zinc-400">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
            {projects.length} {projects.length === 1 ? 'proyecto' : 'proyectos'}
          </span>
        </div>

        {isLoading ? (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {[0, 1].map((item) => (
              <div
                key={item}
                className="h-80 animate-pulse rounded-2xl border border-zinc-800 bg-zinc-900/50"
              />
            ))}
          </div>
        ) : error && projects.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-8 text-center">
            <p className="text-sm text-zinc-400">{error}</p>
          </div>
        ) : projects.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-8 text-center">
            <p className="text-sm text-zinc-400">
              Próximamente se publicarán nuevos casos de estudio técnicos.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {projects.map((project, index) => (
              <article
                key={project.id || `${project.name}-${index}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-[#111114] transition-colors hover:border-cyan-500/40"
              >
                <div className="relative">
                  {project.coverUrl ? (
                    <div className="relative h-44 w-full overflow-hidden border-b border-zinc-800/80 bg-zinc-950">
                      <img
                        src={project.coverUrl}
                        alt={`Portada de ${project.name}`}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#111114] via-transparent to-transparent opacity-80" />
                    </div>
                  ) : (
                    <GeometricHeader index={index} />
                  )}

                  <div className="absolute right-3 top-3 flex items-center gap-2">
                    {project.featured && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 font-mono text-[11px] font-medium text-emerald-300 backdrop-blur-md">
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        Destacado
                      </span>
                    )}
                    {project.status && (
                      <span className="rounded-full border border-zinc-700/80 bg-zinc-950/80 px-2.5 py-1 font-mono text-[11px] text-zinc-300 backdrop-blur-md">
                        {project.status}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <h3 className="text-lg font-semibold tracking-tight text-zinc-100 group-hover:text-cyan-300 transition-colors">
                    {project.name}
                  </h3>

                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-zinc-400">
                    {project.description}
                  </p>

                  {Array.isArray(project.technologies) && project.technologies.length > 0 && (
                    <div className="mt-5 flex flex-wrap gap-2">
                      {project.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-zinc-800 bg-zinc-900/90 px-2.5 py-1 font-mono text-xs text-cyan-300/90"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}

                  {(project.demoUrl || project.githubUrl) && (
                    <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-zinc-800/80 pt-4">
                      {project.demoUrl && (
                        <a
                          href={project.demoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500/15 px-3.5 py-2 text-xs font-medium text-cyan-300 border border-cyan-500/30 transition-colors hover:bg-cyan-500/25"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          Ver Demo
                        </a>
                      )}
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700/80 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-500 hover:text-zinc-100"
                        >
                          <Github className="h-3.5 w-3.5" aria-hidden="true" />
                          Código / GitHub
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
