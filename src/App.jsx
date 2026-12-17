import { useEffect, useState } from 'react';
import profile from './data/profile.json';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import FeaturedProjects from './components/FeaturedProjects.jsx';
import GithubRadar from './components/GithubRadar.jsx';
import ExperienceEducation from './components/ExperienceEducation.jsx';
import Certifications from './components/Certifications.jsx';
import Contact from './components/Contact.jsx';
import Footer from './components/Footer.jsx';

const EMPTY_DATA = {
  generatedAt: null,
  notionProjects: [],
  githubRepos: [],
};

export default function App() {
  const [projectsData, setProjectsData] = useState(EMPTY_DATA);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [dataError, setDataError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProjectsData() {
      try {
        setIsLoadingData(true);
        setDataError(null);
        const response = await fetch('/data/projects.json', {
          signal: controller.signal,
          headers: { Accept: 'application/json' },
        });

        if (!response.ok) {
          throw new Error(`No se pudo cargar projects.json (HTTP ${response.status})`);
        }

        const payload = await response.json();
        setProjectsData({
          generatedAt: payload?.generatedAt ?? null,
          notionProjects: Array.isArray(payload?.notionProjects) ? payload.notionProjects : [],
          githubRepos: Array.isArray(payload?.githubRepos) ? payload.githubRepos : [],
        });
      } catch (err) {
        if (err.name !== 'AbortError') {
          setDataError('No fue posible cargar los datos sincronizados en este momento.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingData(false);
        }
      }
    }

    loadProjectsData();
    return () => controller.abort();
  }, []);

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col">
      <Navbar profile={profile} />

      <main className="flex-1">
        <Hero profile={profile} />

        <FeaturedProjects
          projects={projectsData.notionProjects}
          generatedAt={projectsData.generatedAt}
          isLoading={isLoadingData}
          error={dataError}
        />

        <GithubRadar
          repos={projectsData.githubRepos}
          generatedAt={projectsData.generatedAt}
          githubProfileUrl={profile.github}
          isLoading={isLoadingData}
          error={dataError}
        />

        <ExperienceEducation
          experience={profile.experience}
          education={profile.education}
          skills={profile.skills}
        />

        <Certifications certifications={profile.certifications} />

        <Contact profile={profile} />
      </main>

      <Footer profile={profile} />
    </div>
  );
}
