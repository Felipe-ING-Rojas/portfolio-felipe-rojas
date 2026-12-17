import { useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Mail,
  Phone,
  Send,
} from 'lucide-react';
import { isSupabaseConfigured, submitContactMessage } from '../lib/supabaseClient';

const INITIAL_FORM = {
  name: '',
  email: '',
  subject: '',
  message: '',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Contact({ profile }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error
  const [submitError, setSubmitError] = useState(null);
  const [copiedKey, setCopiedKey] = useState(null);

  const sanitizedPhone = profile.phone.replace(/[^+\d]/g, '');

  async function handleCopy(key, value) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2000);
    } catch {
      // ignore if clipboard API unavailable
    }
  }

  function validate(values) {
    const errors = {};
    if (!values.name.trim() || values.name.trim().length < 2) {
      errors.name = 'Ingresa tu nombre (mínimo 2 caracteres).';
    }
    if (!values.email.trim() || !EMAIL_REGEX.test(values.email.trim())) {
      errors.email = 'Ingresa un correo electrónico válido.';
    }
    if (!values.subject.trim() || values.subject.trim().length < 3) {
      errors.subject = 'Indica un asunto breve (mínimo 3 caracteres).';
    }
    if (!values.message.trim() || values.message.trim().length < 10) {
      errors.message = 'Escribe un mensaje de al menos 10 caracteres.';
    }
    return errors;
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
    if (status === 'error') {
      setStatus('idle');
      setSubmitError(null);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const errors = validate(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setStatus('submitting');
    setSubmitError(null);

    try {
      const result = await submitContactMessage({
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      });

      if (result?.success) {
        setStatus('success');
        setForm(INITIAL_FORM);
        setFieldErrors({});
      } else {
        setStatus('error');
        setSubmitError(
          result?.error ||
            'No fue posible enviar el mensaje. Puedes escribir directamente al correo indicado.'
        );
      }
    } catch {
      setStatus('error');
      setSubmitError(
        'Ocurrió un error inesperado al enviar el mensaje. Intenta nuevamente o contáctame por correo.'
      );
    }
  }

  return (
    <section id="contacto" className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-cyan-400">
            05 // Contacto
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-zinc-50 sm:text-3xl">
            Conversemos sobre tu Proyecto o Infraestructura
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-zinc-400 sm:text-base">
            Disponible para oportunidades en redes, telecomunicaciones, soporte de sistemas
            críticos y proyectos de ingeniería informática.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Direct Contact Channels */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-zinc-800 bg-[#111114] p-5 transition-colors hover:border-cyan-500/40">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-400">
                    <Mail className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-mono text-xs uppercase tracking-wider text-zinc-500">
                      Correo Directo
                    </p>
                    <a
                      href={`mailto:${profile.email}`}
                      className="mt-1 block break-all text-sm font-medium text-zinc-100 hover:text-cyan-300 transition-colors"
                    >
                      {profile.email}
                    </a>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('email', profile.email)}
                  aria-label="Copiar correo electrónico"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 font-mono text-[11px] text-zinc-300 transition-colors hover:border-cyan-500/40 hover:text-cyan-300"
                >
                  {copiedKey === 'email' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                      Copiado
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copiar
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-[#111114] p-5 transition-colors hover:border-emerald-500/40">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                    <Phone className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-mono text-xs uppercase tracking-wider text-zinc-500">
                      Teléfono / WhatsApp
                    </p>
                    <a
                      href={`tel:${sanitizedPhone}`}
                      className="mt-1 block font-mono text-sm font-medium text-zinc-100 hover:text-emerald-300 transition-colors"
                    >
                      {profile.phone}
                    </a>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('phone', profile.phone)}
                  aria-label="Copiar número de teléfono"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 font-mono text-[11px] text-zinc-300 transition-colors hover:border-emerald-500/40 hover:text-emerald-300"
                >
                  {copiedKey === 'phone' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                      Copiado
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copiar
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-950/70 p-5">
              <p className="font-mono text-xs uppercase tracking-wider text-zinc-400">
                Ubicación y Cobertura
              </p>
              <p className="mt-2 text-sm text-zinc-300">
                {profile.location}. Disponibilidad para proyectos presenciales en terreno, faenas
                operacionales y modalidad remota.
              </p>
            </div>
          </div>

          {/* Contact Form backed by Supabase */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-zinc-800 bg-[#111114] p-6 sm:p-8">
              {!isSupabaseConfigured && (
                <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-400" aria-hidden="true" />
                  <p>
                    El servicio de mensajería está en modo de configuración local. También puedes
                    escribirme directamente a{' '}
                    <a
                      href={`mailto:${profile.email}`}
                      className="underline decoration-amber-400/60 hover:text-amber-100"
                    >
                      {profile.email}
                    </a>
                    .
                  </p>
                </div>
              )}

              {status === 'success' ? (
                <div
                  role="status"
                  className="flex flex-col items-center justify-center py-10 text-center"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border border-emerald-500/40 bg-emerald-500/15 text-emerald-400">
                    <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-lg font-semibold text-zinc-100">
                    Mensaje enviado correctamente
                  </h3>
                  <p className="mt-2 max-w-md text-sm text-zinc-400">
                    Gracias por contactarme. Revisaré tu mensaje y te responderé a la brevedad.
                  </p>
                  <button
                    type="button"
                    onClick={() => setStatus('idle')}
                    className="mt-6 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-cyan-500/50 hover:text-cyan-300"
                  >
                    Enviar otro mensaje
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block font-mono text-xs text-zinc-300"
                      >
                        Nombre *
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        value={form.name}
                        onChange={handleChange}
                        aria-invalid={Boolean(fieldErrors.name)}
                        placeholder="Tu nombre completo"
                        className={`mt-2 w-full rounded-lg border bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500/60 ${
                          fieldErrors.name
                            ? 'border-rose-500/60'
                            : 'border-zinc-800 focus:border-cyan-500/60'
                        }`}
                      />
                      {fieldErrors.name && (
                        <p className="mt-1.5 text-xs text-rose-400">{fieldErrors.name}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block font-mono text-xs text-zinc-300"
                      >
                        Correo Electrónico *
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        value={form.email}
                        onChange={handleChange}
                        aria-invalid={Boolean(fieldErrors.email)}
                        placeholder="nombre@empresa.cl"
                        className={`mt-2 w-full rounded-lg border bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500/60 ${
                          fieldErrors.email
                            ? 'border-rose-500/60'
                            : 'border-zinc-800 focus:border-cyan-500/60'
                        }`}
                      />
                      {fieldErrors.email && (
                        <p className="mt-1.5 text-xs text-rose-400">{fieldErrors.email}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="block font-mono text-xs text-zinc-300"
                    >
                      Asunto *
                    </label>
                    <input
                      id="contact-subject"
                      name="subject"
                      type="text"
                      value={form.subject}
                      onChange={handleChange}
                      aria-invalid={Boolean(fieldErrors.subject)}
                      placeholder="Ej: Consulta sobre infraestructura de redes o proyecto TI"
                      className={`mt-2 w-full rounded-lg border bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500/60 ${
                        fieldErrors.subject
                          ? 'border-rose-500/60'
                          : 'border-zinc-800 focus:border-cyan-500/60'
                      }`}
                    />
                    {fieldErrors.subject && (
                      <p className="mt-1.5 text-xs text-rose-400">{fieldErrors.subject}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block font-mono text-xs text-zinc-300"
                    >
                      Mensaje *
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={5}
                      value={form.message}
                      onChange={handleChange}
                      aria-invalid={Boolean(fieldErrors.message)}
                      placeholder="Cuéntame los detalles de tu requerimiento o consulta..."
                      className={`mt-2 w-full resize-y rounded-lg border bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500/60 ${
                        fieldErrors.message
                          ? 'border-rose-500/60'
                          : 'border-zinc-800 focus:border-cyan-500/60'
                      }`}
                    />
                    {fieldErrors.message && (
                      <p className="mt-1.5 text-xs text-rose-400">{fieldErrors.message}</p>
                    )}
                  </div>

                  {status === 'error' && submitError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-200"
                    >
                      <AlertCircle
                        className="h-4 w-4 shrink-0 mt-0.5 text-rose-400"
                        aria-hidden="true"
                      />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <span className="font-mono text-[11px] text-zinc-500">
                      * Campos obligatorios
                    </span>
                    <button
                      type="submit"
                      disabled={status === 'submitting'}
                      className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#111114]"
                    >
                      {status === 'submitting' ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          Enviando...
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4" aria-hidden="true" />
                          Enviar Mensaje
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
