import { ArrowRight, Award, Download } from 'lucide-react';
import Img from '../components/ui/Img';
import SmartLink from '../components/ui/SmartLink';
import SocialLinks from '../components/layout/SocialLinks';
import { asset } from '../config';
import { useContent } from '../content/useContent';
import type { Section } from '../content/types';
import { track } from '../lib/track';

const Hero = ({ section }: { section: Section }) => {
  const { settings: s } = useContent();
  const photo = s.heroImage || s.aboutImage;

  return (
    <section id={section.slug} className="py-16 sm:py-24">
      <div className="wrap grid items-center gap-12 lg:grid-cols-12">
        <div className={photo ? 'lg:col-span-7' : 'lg:col-span-9'}>
          {s.availability && (
            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs">
              <span className="h-2 w-2 rounded-full bg-green-500" /> {s.availability}
            </p>
          )}
          <p className="eyebrow mb-4">{s.heroRole}</p>
          <h1 className="text-5xl font-semibold leading-[1.05] sm:text-6xl">{s.heroName}</h1>
          <p className="mt-5 max-w-xl font-display text-2xl leading-snug text-fg/90">{s.heroHeadline}</p>
          <p className="mt-4 max-w-xl text-muted">{s.heroTagline}</p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {s.resumeFile && (
              <a href={asset(s.resumeFile)} onClick={() => track('cv')} download target="_blank" rel="noopener noreferrer" className="btn-primary">
                <Download className="h-4 w-4" /> Download CV
              </a>
            )}
            {s.heroButtons.map((button) => (
              <SmartLink key={button.label} url={button.url} className={button.style === 'secondary' || s.resumeFile ? 'btn-secondary' : 'btn-primary'}>
                {button.label} <ArrowRight className="h-4 w-4" />
              </SmartLink>
            ))}
            <SocialLinks only={['GitHub', 'LinkedIn']} />
          </div>

          {s.heroHighlight && (
            <p className="mt-10 flex items-start gap-3 border-t border-line pt-6 text-sm text-muted">
              <Award className="h-5 w-5 shrink-0 text-accent" /> {s.heroHighlight}
            </p>
          )}
        </div>

        {photo && (
          <div className="lg:col-span-5">
            <Img src={photo} alt={s.heroName} eager width={720} className="aspect-[4/5] w-full max-w-md rounded-2xl border border-line object-cover shadow-lift lg:ml-auto" />
          </div>
        )}
      </div>
    </section>
  );
};

export default Hero;
