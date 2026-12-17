import { FileText, Github, Linkedin, Mail } from 'lucide-react';

export default function Footer({ profile }) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-zinc-800/80 bg-[#09090b] py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-4 sm:px-6 md:flex-row lg:px-8">
        <div className="text-center md:text-left">
          <p className="text-sm font-medium text-zinc-200">{profile.name}</p>
          <p className="mt-1 font-mono text-xs text-zinc-500">
            © {year} · felipeandres.site · {profile.title}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-zinc-400">
          <a href="#inicio" className="transition-colors hover:text-cyan-300">
            Inicio
          </a>
          <a href="#proyectos" className="transition-colors hover:text-cyan-300">
            Proyectos
          </a>
          <a href="#github" className="transition-colors hover:text-cyan-300">
            GitHub
          </a>
          <a href="#certificaciones" className="transition-colors hover:text-cyan-300">
            Certificaciones
          </a>
          <a
            href="/cv.html"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-cyan-400 transition-colors hover:text-cyan-300"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            CV
          </a>
          <span className="h-3.5 w-px bg-zinc-800" aria-hidden="true" />
          <a
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="text-zinc-400 transition-colors hover:text-zinc-100"
          >
            <Github className="h-4 w-4" aria-hidden="true" />
          </a>
          <a
            href={profile.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className="text-zinc-400 transition-colors hover:text-zinc-100"
          >
            <Linkedin className="h-4 w-4" aria-hidden="true" />
          </a>
          <a
            href={`mailto:${profile.email}`}
            aria-label="Correo electrónico"
            className="text-zinc-400 transition-colors hover:text-zinc-100"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
