import { useMemo, useState } from 'react';
import { Award, Calendar, Check, Clock, Copy, ShieldCheck } from 'lucide-react';

export default function Certifications({ certifications = [] }) {
  const [selectedCategory, setSelectedCategory] = useState('Todas');
  const [copiedId, setCopiedId] = useState(null);

  const categories = useMemo(() => {
    const counts = new Map();
    certifications.forEach((cert) => {
      if (cert.category) {
        counts.set(cert.category, (counts.get(cert.category) || 0) + 1);
      }
    });
    return [
      { name: 'Todas', count: certifications.length },
      ...Array.from(counts.entries()).map(([name, count]) => ({ name, count })),
    ];
  }, [certifications]);

  const filteredCertifications = useMemo(() => {
    if (selectedCategory === 'Todas') return certifications;
    return certifications.filter((cert) => cert.category === selectedCategory);
  }, [certifications, selectedCategory]);

  async function handleCopyCredential(certId, credentialId) {
    if (!credentialId) return;
    try {
      await navigator.clipboard.writeText(credentialId);
      setCopiedId(certId);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === certId ? null : prev));
      }, 2200);
    } catch {
      // Fallback for restricted clipboard contexts
      const textarea = document.createElement('textarea');
      textarea.value = credentialId;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'absolute';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopiedId(certId);
        window.setTimeout(() => {
          setCopiedId((prev) => (prev === certId ? null : prev));
        }, 2200);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  }

  return (
    <section id="certificaciones" className="border-b border-zinc-800/80 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-emerald-400">
              04 // Certificaciones y Diplomados
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-zinc-50 sm:text-3xl">
              Credenciales y Formación Continua
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-zinc-400 sm:text-base">
              Certificaciones en gobernanza de inteligencia artificial, redes, seguridad
              informática, administración de sistemas y gestión de proyectos.
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-md border border-zinc-800 bg-zinc-900/70 px-3 py-1.5 font-mono text-xs text-zinc-400">
            <Award className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            {certifications.length} credenciales
          </span>
        </div>

        {/* Dynamic Category Filter Pills */}
        <div
          className="mt-8 flex flex-wrap gap-2"
          role="group"
          aria-label="Filtrar certificaciones por categoría"
        >
          {categories.map((cat) => {
            const active = selectedCategory === cat.name;
            return (
              <button
                key={cat.name}
                type="button"
                onClick={() => setSelectedCategory(cat.name)}
                aria-pressed={active}
                className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 font-mono text-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 ${
                  active
                    ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                    : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                }`}
              >
                <span>{cat.name}</span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[11px] ${
                    active ? 'bg-emerald-500/20 text-emerald-200' : 'bg-zinc-800 text-zinc-400'
                  }`}
                >
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Certifications Grid */}
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredCertifications.map((cert) => {
            const hasCredential = Boolean(cert.credentialId);
            const isCopied = copiedId === cert.id;

            return (
              <article
                key={cert.id}
                className={`flex flex-col justify-between rounded-2xl border p-5 transition-colors ${
                  hasCredential
                    ? 'border-cyan-500/35 bg-gradient-to-b from-[#12161b] to-[#111114] hover:border-cyan-400/60'
                    : 'border-zinc-800 bg-[#111114] hover:border-zinc-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1 font-mono text-[11px] text-cyan-300">
                      {cert.category}
                    </span>
                    <span className="font-mono text-xs text-zinc-400">{cert.year}</span>
                  </div>

                  <h3 className="mt-4 text-base font-semibold leading-snug text-zinc-100">
                    {cert.title}
                  </h3>

                  <p className="mt-1.5 text-sm text-zinc-400">{cert.issuer}</p>

                  <div className="mt-4 space-y-1.5 text-xs text-zinc-400">
                    {cert.hours && (
                      <p className="inline-flex items-center gap-1.5 font-mono text-[11px] text-zinc-300">
                        <Clock className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                        <span>{cert.hours}</span>
                      </p>
                    )}

                    {(cert.issuedAt || cert.expiresAt) && (
                      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] text-zinc-400">
                        <Calendar className="h-3.5 w-3.5 text-cyan-400 shrink-0" aria-hidden="true" />
                        <span>
                          {cert.issuedAt ? `Emitido: ${cert.issuedAt}` : ''}
                          {cert.issuedAt && cert.expiresAt ? ' · ' : ''}
                          {cert.expiresAt ? `Vence: ${cert.expiresAt}` : ''}
                        </span>
                      </p>
                    )}
                  </div>
                </div>

                {hasCredential && (
                  <div className="mt-5 border-t border-zinc-800/90 pt-4">
                    <div className="flex items-center gap-1.5 font-mono text-[11px] text-emerald-400">
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>ID de Credencial Verificable</span>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-zinc-800 bg-zinc-950/90 px-3 py-2">
                      <code className="truncate font-mono text-[11px] text-zinc-300">
                        {cert.credentialId}
                      </code>
                      <button
                        type="button"
                        onClick={() => handleCopyCredential(cert.id, cert.credentialId)}
                        aria-label={`Copiar ID de credencial de ${cert.title}`}
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[11px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 ${
                          isCopied
                            ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                            : 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20'
                        }`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3 w-3" aria-hidden="true" />
                            Copiado
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" aria-hidden="true" />
                            Copiar ID
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
