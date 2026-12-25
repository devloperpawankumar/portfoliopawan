import type { ReactNode } from 'react';
import Reveal from './Reveal';
import type { Section as SectionData } from '../../content/types';

// Heading on the left, content on the right: the same rhythm for every section.
const Section = ({ section, children, wide }: { section: SectionData; children: ReactNode; wide?: boolean }) => (
  <section id={section.slug} aria-labelledby={`${section.slug}-title`} className="scroll-mt-20 border-t border-line py-20 sm:py-24">
    <Reveal className={`wrap ${wide ? '' : 'grid gap-10 lg:grid-cols-12'}`}>
      <header className={wide ? 'mb-10 max-w-2xl' : 'lg:col-span-4'}>
        {section.eyebrow && <p className="eyebrow mb-3">{section.eyebrow}</p>}
        <h2 id={`${section.slug}-title`} className="text-3xl font-semibold sm:text-4xl">{section.title}</h2>
        {section.subtitle && <p className="mt-4 text-muted">{section.subtitle}</p>}
      </header>
      <div className={wide ? '' : 'lg:col-span-8'}>{children}</div>
    </Reveal>
  </section>
);

export default Section;
