import { useState } from 'react';
import { Code, ExternalLink, Github, Star } from 'lucide-react';
import SectionShell from './SectionShell';
import SmartLink from './SmartLink';
import { asset } from '../config';
import { useContent } from '../content/useContent';
import type { Section } from '../content/types';

const Projects = ({ section }: { section: Section }) => {
  const { projects } = useContent().collections;
  const [activeTab, setActiveTab] = useState('All');

  const tabs = ['All', ...new Set(projects.map((p) => p.category).filter(Boolean))];
  const shown = projects
    .filter((p) => activeTab === 'All' || p.category === activeTab)
    .sort((a, b) => Number(b.featured) - Number(a.featured));

  return (
    <SectionShell section={section}>
      <div className="flex justify-center mb-12">
        <div className="flex flex-wrap justify-center bg-white/5 backdrop-blur-sm rounded-3xl p-1 border border-white/10">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 rounded-full font-medium transition-all duration-300 ${
                activeTab === tab ? 'bg-gradient-to-r from-accent to-accent2 text-white shadow-lg' : 'text-purple-200 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {shown.map((project) => (
          <article key={project.id} className="group flex flex-col bg-white/5 backdrop-blur-sm rounded-2xl overflow-hidden border border-white/10 hover:border-accent/50 hover:bg-white/10 hover:-translate-y-1 transition-all duration-300">
            <div className="relative overflow-hidden">
              {project.image ? (
                <img src={asset(project.image)} alt={project.title} loading="lazy" className="w-full h-48 object-cover object-top transition-transform duration-500 group-hover:scale-110" />
              ) : (
                <div className="w-full h-48 bg-gradient-to-br from-accent/30 to-accent2/30" />
              )}
              {project.featured && (
                <span className="absolute top-3 left-3 flex items-center gap-1 bg-yellow-400 text-yellow-950 text-xs font-semibold px-2 py-1 rounded-full">
                  <Star className="w-3 h-3" /> Featured
                </span>
              )}
            </div>

            <div className="p-6 flex flex-col flex-1">
              <div className="flex items-center gap-2 mb-2">
                <Code className="w-4 h-4 text-purple-400" />
                <span className="text-purple-300 text-sm">{project.category}</span>
              </div>
              <h3 className="text-xl font-bold text-white mb-3">{project.title}</h3>
              <p className="text-purple-200 text-sm mb-4 line-clamp-3">{project.description}</p>
              <div className="flex flex-wrap gap-2 mb-4">
                {project.tech.map((tech) => (
                  <span key={tech} className="bg-accent/20 text-purple-200 px-2 py-1 rounded-full text-xs border border-accent/30">{tech}</span>
                ))}
              </div>

              <div className="flex gap-3 mt-auto">
                {project.liveUrl && (
                  <SmartLink url={project.liveUrl} className="bg-gradient-to-r from-accent to-accent2 text-white px-4 py-2 rounded-full text-sm font-medium hover:shadow-lg hover:shadow-accent/25 transition-all duration-300 inline-flex items-center gap-2">
                    View Live <ExternalLink className="w-4 h-4" />
                  </SmartLink>
                )}
                {project.githubUrl && (
                  <SmartLink url={project.githubUrl} className="bg-white/10 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-white/20 inline-flex items-center gap-2">
                    Code <Github className="w-4 h-4" />
                  </SmartLink>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </SectionShell>
  );
};

export default Projects;
