import SectionShell from './SectionShell';
import { asset } from '../config';
import { icon } from '../content/icons';
import { useContent } from '../content/useContent';
import type { Section } from '../content/types';

const About = ({ section }: { section: Section }) => {
  const { settings: s, collections } = useContent();

  return (
    <SectionShell section={section}>
      <div className="grid lg:grid-cols-2 gap-12 items-center">
        {s.aboutImage && (
          <div className="relative">
            <div className="bg-gradient-to-br from-accent/20 to-accent2/20 rounded-2xl p-8 backdrop-blur-sm border border-white/10">
              <img src={asset(s.aboutImage)} alt={s.heroName} loading="lazy" className="w-full object-cover rounded-xl shadow-lg" />
              {s.badgeTitle && (
                <div className="absolute md:-bottom-7 md:-right-7 -bottom-5 -right-1 drop-shadow-2xl animate-float z-20">
                  <div className="bg-gradient-to-r from-yellow-200 via-yellow-400 to-yellow-500 px-3 py-2 md:px-6 md:py-4 rounded-2xl shadow-xl border border-yellow-300 text-yellow-900 relative">
                    <span className="absolute -top-4 -right-4 animate-bounce text-3xl">✨</span>
                    <p className="uppercase md:text-xl font-extrabold tracking-widest">★ {s.badgeTitle}</p>
                    <p className="mt-1 text-[11px] md:text-[13px] font-semibold tracking-wide">{s.badgeSubtitle}</p>
                    <p className="mt-2 text-xs font-mono italic">{s.badgeNote}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        <div>
          <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/10 mb-8 space-y-6">
            <h3 className="text-2xl font-bold text-white">{s.aboutHeading}</h3>
            {s.aboutText.split(/\n\s*\n/).map((paragraph, i) => (
              <p key={i} className="text-purple-200 text-lg leading-relaxed">{paragraph}</p>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4">
            {collections.skills.map((skill) => {
              const Icon = icon(skill.icon);
              return (
                <div key={skill.id} className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10 hover:bg-white/10 transition-all duration-300">
                  <div className="flex items-center gap-3 mb-3">
                    <Icon className="w-6 h-6 text-purple-400 shrink-0" />
                    <h4 className="font-semibold text-white">{skill.name}</h4>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {skill.items.map((item) => (
                      <span key={item} className="text-xs text-purple-200 bg-white/5 border border-white/10 rounded-full px-2 py-1">{item}</span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </SectionShell>
  );
};

export default About;
