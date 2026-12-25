import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import ProjectCard from '../components/ui/ProjectCard';
import Section from '../components/ui/Section';
import { useContent } from '../content/useContent';
import type { Section as SectionData } from '../content/types';

const Work = ({ section }: { section: SectionData }) => {
  const { projects } = useContent().collections;
  const featured = projects.filter((p) => p.featured);
  // Without any project marked "featured", show the full stack ones first, up to six.
  const shown = featured.length ? featured : [...projects].sort((a, b) => b.tech.length - a.tech.length).slice(0, 6);

  return (
    <Section section={section} wide>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((project) => <ProjectCard key={project.id} project={project} />)}
      </div>
      <Link to="/projects" className="btn-secondary mt-10">All projects ({projects.length}) <ArrowRight className="h-4 w-4" /></Link>
    </Section>
  );
};

export default Work;
