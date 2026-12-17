import { useMemo, useState } from 'react';
import {
  Calendar,
  ExternalLink,
  GitBranch,
  Github,
  Globe,
  Lock,
  Star,
} from 'lucide-react';

const LANGUAGE_COLORS = {
  JavaScript: '#facc15',
  TypeScript: '#38bdf8',
  Python: '#34d399',
  HTML: '#fb923c',
  CSS: '#a78bfa',
  Shell: '#4ade80',
  SQL: '#22d3ee',
  Java: '#f87171',
  'C#': '#c084fc',
  PHP: '#818cf8',
};

function formatDate(isoString) {
  if (!isoString) return null;
  try {
    return new Intl.DateTimeFormat('es-CL', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(isoString));
  } catch {
    return null;
  }
}

export default function GithubRadar({
  repos = [],
  generatedAt,
  githubProfileUrl,
  isLoading,
  error,
}) {
  const [filter, setFilter] = useState('all');

  const counts = useMemo(() => {
    const publicCount = repos.filter((repo) => !repo.isPrivate).length;
    const privateCount = repos.filter((repo) => repo.isPrivate).length;
    return {
      all: repos.length,
      public: publicCount,
      private: privateCount,
    };
  }, [repos]);

  const filteredRepos = useMemo(() => {
    if (filter === 'public') return repos.filter((repo) => !repo.isPrivate);
    if (filter === 'private') return repos.filter((repo) => repo.isPrivate);
    return repos;
  }, [repos, filter]);

  const filterButtons = [
    { id: 'all', label: 'Todos', count: counts.all },
    { id: 'public', label: 'Públicos', count: counts.public },
    { id: 'private', label: 'Privados', count: counts.private },
  ];

  const syncedDate = formatDate(generatedAt);

  return (
    <section id="github" className="border-b border-zinc-800/80 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-emerald-400">
              02 // GitHub Radar
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-zinc-50 sm:text-3xl">
              Actividad y Repositorios
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-zinc-400 sm:text-base">
              Inventario sincronizado automáticamente desde GitHub. Los repositorios privados
              muestran únicamente su identificador por política de confidencialidad.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {syncedDate && (
              <span className="font-mono text-xs text-zinc-500">
                Sincronizado: {syncedDate}
              </span>
            )}
            <a
              href={githubProfileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-700/80 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-cyan-500/50 hover:text-cyan-300"
            >
              <Github className="h-3.5 w-3.5" aria-hidden="true" />
              Ver perfil en GitHub
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Filter bar */}
        <div
          className="mt-8 flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Filtrar repositorios de GitHub"
        >
          {filterButtons.map((btn) => {
            const active = filter === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => setFilter(btn.id)}
                aria-pressed={active}
                className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 font-mono text-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 ${
                  active
                    ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-200'
                    : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                }`}
              >
                <span>{btn.label}</span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[11px] ${
                    active ? 'bg-cyan-500/20 text-cyan-200' : 'bg-zinc-800 text-zinc-400'
                  }`}
                >
                  {btn.count}
                </span>
              </button>
            );
          })}
        </div>

        {isLoading ? (
          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="h-44 animate-pulse rounded-xl border border-zinc-800 bg-zinc-900/50"
              />
            ))}
          </div>
        ) : error && repos.length === 0 ? (
          <div className="mt-8 rounded-xl border border-zinc-800 bg-zinc-900/40 p-8 text-center">
            <p className="text-sm text-zinc-400">{error}</p>
          </div>
        ) : filteredRepos.length === 0 ? (
          <div className="mt-8 rounded-xl border border-zinc-800 bg-zinc-900/40 p-8 text-center">
            <p className="text-sm text-zinc-400">
              No hay repositorios en esta categoría por el momento.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredRepos.map((repo, index) => {
              if (repo.isPrivate) {
                return (
                  <article
                    key={`private-${repo.name}-${index}`}
                    className="flex flex-col justify-between rounded-xl border border-dashed border-zinc-800 bg-zinc-950/80 p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-400">
                        <Lock className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700/80 bg-zinc-900 px-2.5 py-1 font-mono text-[11px] text-zinc-400">
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        Repositorio Privado
                      </span>
                    </div>

                    <div className="mt-6">
                      <h3 className="break-words font-mono text-sm font-semibold text-zinc-200">
                        {repo.name}
                      </h3>
                    </div>
                  </article>
                );
              }

              const langColor = LANGUAGE_COLORS[repo.language] || '#94a3b8';
              const updatedLabel = formatDate(repo.updated_at);

              return (
                <article
                  key={`public-${repo.name}-${index}`}
                  className="group flex flex-col justify-between rounded-xl border border-zinc-800 bg-[#111114] p-5 transition-colors hover:border-cyan-500/40"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2 min-w-0">
                        <GitBranch
                          className="h-4 w-4 shrink-0 text-cyan-400"
                          aria-hidden="true"
                        />
                        <h3 className="truncate font-mono text-sm font-semibold text-zinc-100 group-hover:text-cyan-300 transition-colors">
                          {repo.name}
                        </h3>
                      </div>

                      <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-zinc-800 bg-zinc-900 px-2 py-0.5 font-mono text-xs text-zinc-300">
                        <Star className="h-3 w-3 text-amber-400" aria-hidden="true" />
                        {typeof repo.stargazers_count === 'number' ? repo.stargazers_count : 0}
                      </span>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-zinc-400 line-clamp-3">
                      {repo.description || 'Repositorio público sin descripción registrada.'}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-zinc-800/80">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
                      <div className="flex items-center gap-3">
                        {repo.language && (
                          <span className="inline-flex items-center gap-1.5 font-mono text-xs text-zinc-300">
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: langColor }}
                              aria-hidden="true"
                            />
                            {repo.language}
                          </span>
                        )}
                        {updatedLabel && (
                          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-zinc-500">
                            <Calendar className="h-3 w-3" aria-hidden="true" />
                            {updatedLabel}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {repo.html_url && (
                        <a
                          href={repo.html_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-md border border-zinc-700/80 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-cyan-500/50 hover:text-cyan-300"
                        >
                          <Github className="h-3.5 w-3.5" aria-hidden="true" />
                          Repositorio
                        </a>
                      )}
                      {repo.homepage && (
                        <a
                          href={repo.homepage}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-medium text-emerald-300 transition-colors hover:bg-emerald-500/20"
                        >
                          <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                          Live Demo
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
