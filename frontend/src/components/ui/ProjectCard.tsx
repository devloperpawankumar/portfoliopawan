import { ArrowUpRight, Github } from 'lucide-react';
import { Link } from 'react-router-dom';
import Img from './Img';
import SmartLink from './SmartLink';
import { useContent } from '../../content/useContent';
import type { Project } from '../../content/types';

const ProjectCard = ({ project }: { project: Project }) => {
  const category = useContent().collections.projectCategories.find((c) => c.id === project.categoryId);
  const page = `/projects/${project.slug}`;

  return (
    <article className="card card-hover group flex flex-col overflow-hidden">
      <Link to={page} tabIndex={-1} aria-hidden="true" className="block aspect-[16/10] overflow-hidden border-b border-line bg-line/30">
        {project.image && <Img src={project.image} alt="" width={640} className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]" />}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="eyebrow mb-2">{category?.title ?? 'Project'}</p>
        <h3 className="text-lg font-semibold"><Link to={page} className="hover:text-accent">{project.title}</Link></h3>
        <p className="mt-2 line-clamp-3 text-sm text-muted">{project.description}</p>
        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Technologies">
          {project.tech.slice(0, 4).map((tech) => <li key={tech} className="chip">{tech}</li>)}
          {project.tech.length > 4 && <li className="chip">+{project.tech.length - 4}</li>}
        </ul>
        <div className="mt-auto flex items-center gap-4 pt-5 text-sm font-medium">
          <Link to={page} className="text-link">Details</Link>
          {project.liveUrl && <SmartLink url={project.liveUrl} className="inline-flex items-center gap-1 text-muted hover:text-fg">Live <ArrowUpRight className="h-4 w-4" /></SmartLink>}
          {project.githubUrl && <SmartLink url={project.githubUrl} className="inline-flex items-center gap-1 text-muted hover:text-fg">Code <Github className="h-4 w-4" /></SmartLink>}
        </div>
      </div>
    </article>
  );
};

export default ProjectCard;
