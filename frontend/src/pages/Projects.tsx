import { useState } from 'react';
import ProjectCard from '../components/ui/ProjectCard';
import { useContent } from '../content/useContent';
import { useMeta } from '../lib/meta';

const Projects = () => {
  const { settings, collections: { projects, projectCategories } } = useContent();
  const [category, setCategory] = useState('');
  const [query, setQuery] = useState('');
  useMeta(`Projects | ${settings.heroName}`);

  const used = projectCategories.filter((c) => projects.some((p) => p.categoryId === c.id));
  const text = query.trim().toLowerCase();
  const shown = projects.filter((p) =>
    (!category || p.categoryId === category) &&
    (!text || [p.title, p.description, ...p.tech].join(' ').toLowerCase().includes(text)));

  return (
    <div className="wrap py-16">
      <p className="eyebrow mb-3">Portfolio</p>
      <h1 className="text-4xl font-semibold sm:text-5xl">Projects</h1>

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          {[{ id: '', title: 'All' }, ...used].map((c) => (
            <button key={c.id} onClick={() => setCategory(c.id)} aria-pressed={category === c.id}
              className={`rounded-lg border px-3.5 py-1.5 text-sm transition ${category === c.id ? 'border-accent bg-accent/10 text-accent' : 'border-line text-muted hover:text-fg'}`}>
              {c.title}
            </button>
          ))}
        </div>
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search projects or technology" aria-label="Search projects" className="field sm:max-w-xs" />
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((project) => <ProjectCard key={project.id} project={project} />)}
      </div>
      {shown.length === 0 && <p className="mt-8 text-muted">No projects match.</p>}
    </div>
  );
};

export default Projects;
