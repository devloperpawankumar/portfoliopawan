import { ArrowLeft, ArrowUpRight, Github } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import Img from '../components/ui/Img';
import SmartLink from '../components/ui/SmartLink';
import NotFound from './NotFound';
import { useContent } from '../content/useContent';
import { paragraphs } from '../lib/format';
import { useMeta } from '../lib/meta';

const Block = ({ title, text }: { title: string; text?: string }) =>
  text ? (
    <section>
      <h2 className="text-2xl font-semibold">{title}</h2>
      <div className="mt-4 space-y-4 leading-7 text-muted">{paragraphs(text).map((p, i) => <p key={i}>{p}</p>)}</div>
    </section>
  ) : null;

const ProjectDetail = () => {
  const { slug } = useParams();
  const { settings, collections } = useContent();
  const project = collections.projects.find((p) => p.slug === slug);
  useMeta(project && `${project.title} | ${settings.heroName}`, project?.description);

  if (!project) return <NotFound />;
  const category = collections.projectCategories.find((c) => c.id === project.categoryId);
  const shots = (project.screenshots ?? []).filter((s) => s.image);

  return (
    <article className="wrap py-12">
      <Link to="/projects" className="inline-flex items-center gap-2 text-sm text-muted hover:text-fg"><ArrowLeft className="h-4 w-4" /> All projects</Link>

      <header className="mt-8 max-w-3xl">
        <p className="eyebrow mb-3">{[category?.title, project.status].filter(Boolean).join(' · ')}</p>
        <h1 className="text-4xl font-semibold sm:text-5xl">{project.title}</h1>
        <p className="mt-5 text-lg text-muted">{project.description}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          {project.liveUrl && <SmartLink url={project.liveUrl} className="btn-primary">Live demo <ArrowUpRight className="h-4 w-4" /></SmartLink>}
          {project.githubUrl && <SmartLink url={project.githubUrl} className="btn-secondary"><Github className="h-4 w-4" /> Source code</SmartLink>}
        </div>
      </header>

      {project.image && <Img src={project.image} alt={`${project.title} screenshot`} eager width={1200} className="mt-10 w-full rounded-2xl border border-line shadow-lift" />}

      <div className="mt-12 grid gap-12 lg:grid-cols-12">
        <div className="space-y-12 lg:col-span-8">
          {project.features && project.features.length > 0 && (
            <section>
              <h2 className="text-2xl font-semibold">Key features</h2>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-muted">{project.features.map((f) => <li key={f}>{f}</li>)}</ul>
            </section>
          )}
          <Block title="Challenges" text={project.challenges} />
          <Block title="Solutions" text={project.solutions} />
          {shots.length > 0 && (
            <section>
              <h2 className="text-2xl font-semibold">Screenshots</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {shots.map((shot) => (
                  <figure key={shot.image}>
                    <a href={shot.image.startsWith('http') ? shot.image : undefined} target="_blank" rel="noopener noreferrer">
                      <Img src={shot.image} alt={shot.caption || project.title} width={640} className="w-full rounded-xl border border-line" />
                    </a>
                    {shot.caption && <figcaption className="mt-2 text-sm text-muted">{shot.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            </section>
          )}
        </div>
        {project.tech.length > 0 && (
          <aside className="lg:col-span-4">
            <div className="card p-5 lg:sticky lg:top-24">
              <h2 className="eyebrow mb-4">Technologies</h2>
              <ul className="flex flex-wrap gap-1.5">{project.tech.map((t) => <li key={t} className="chip">{t}</li>)}</ul>
            </div>
          </aside>
        )}
      </div>
    </article>
  );
};

export default ProjectDetail;
