import { ExternalLink } from 'lucide-react';
import SectionShell from '../SectionShell';
import SmartLink from '../SmartLink';
import { asset } from '../../config';
import { useContent } from '../../content/useContent';
import type { Section } from '../../content/types';

const Now = ({ section }: { section: Section }) => {
  const { current } = useContent().collections;

  return (
    <SectionShell section={section}>
      <div className={`grid gap-6 ${current.length === 1 ? '' : 'md:grid-cols-2'} max-w-4xl mx-auto`}>
        {current.map((item) => (
          <article key={item.id} className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
            {item.image && <img src={asset(item.image)} alt="" loading="lazy" className="w-full h-40 object-cover rounded-xl mb-4" />}
            {item.status && (
              <p className="flex items-center gap-2 text-sm text-green-300 mb-2">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" /> {item.status}
              </p>
            )}
            <h3 className="text-xl font-bold text-white">{item.title}</h3>
            <p className="text-purple-300 mb-3">{item.role}</p>
            <p className="text-purple-200 text-sm whitespace-pre-line mb-4">{item.description}</p>
            {item.progress !== null && (
              <div className="mb-4">
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-accent to-accent2" style={{ width: `${Math.min(Math.max(item.progress, 0), 100)}%` }} />
                </div>
                <p className="text-xs text-purple-300 mt-1">{item.progress}% complete</p>
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              {item.tech.map((t) => (
                <span key={t} className="bg-accent/20 text-purple-200 px-2 py-1 rounded-full text-xs border border-accent/30">{t}</span>
              ))}
            </div>
            {item.link && (
              <SmartLink url={item.link} className="inline-flex items-center gap-2 text-sm text-white mt-4 hover:underline">
                Take a look <ExternalLink className="w-4 h-4" />
              </SmartLink>
            )}
          </article>
        ))}
      </div>
    </SectionShell>
  );
};

export default Now;
