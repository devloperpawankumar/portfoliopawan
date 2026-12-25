import { ArrowUpRight } from 'lucide-react';
import Img from '../components/ui/Img';
import Section from '../components/ui/Section';
import SmartLink from '../components/ui/SmartLink';
import { useContent } from '../content/useContent';
import type { Section as SectionData } from '../content/types';

const Now = ({ section }: { section: SectionData }) => {
  const { current } = useContent().collections;

  return (
    <Section section={section}>
      <div className="space-y-4">
        {current.map((item) => {
          const progress = item.progress === null ? null : Math.min(Math.max(item.progress, 0), 100);
          return (
            <article key={item.id} className="card p-5">
              {item.image && <Img src={item.image} alt="" className="mb-4 h-44 w-full rounded-lg object-cover" />}
              {item.status && <p className="eyebrow mb-2">{item.status}</p>}
              <h3 className="text-lg font-semibold">{item.title}</h3>
              <p className="text-sm text-muted">{item.role}</p>
              {item.description && <p className="mt-3 whitespace-pre-line text-muted">{item.description}</p>}
              {progress !== null && (
                <div className="mt-4 flex items-center gap-3">
                  <progress value={progress} max={100} aria-label={`${item.title} progress`} className="h-1.5 flex-1 overflow-hidden rounded-full [&::-moz-progress-bar]:bg-accent [&::-webkit-progress-bar]:bg-line [&::-webkit-progress-value]:bg-accent" />
                  <span className="font-mono text-xs text-muted">{progress}%</span>
                </div>
              )}
              {item.tech.length > 0 && <ul className="mt-4 flex flex-wrap gap-1.5">{item.tech.map((t) => <li key={t} className="chip">{t}</li>)}</ul>}
              {item.link && <SmartLink url={item.link} className="text-link mt-4 inline-flex items-center gap-1 text-sm">Take a look <ArrowUpRight className="h-4 w-4" /></SmartLink>}
            </article>
          );
        })}
      </div>
    </Section>
  );
};

export default Now;
