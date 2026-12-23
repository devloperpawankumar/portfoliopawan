import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Section } from '../content/types';

interface Props { section: Section; shaded?: boolean; children: ReactNode }

// Shared heading and fade-in for every section below the hero.
const SectionShell = ({ section, shaded, children }: Props) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, { rootMargin: '0px 0px -10% 0px' });
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <section id={section.slug} className={`py-20 px-4 scroll-mt-16 ${shaded ? 'bg-black/20' : ''}`}>
      <div
        ref={ref}
        className={`max-w-6xl mx-auto transition-all duration-700 motion-reduce:transition-none ${
          visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8 motion-reduce:opacity-100 motion-reduce:translate-y-0'
        }`}
      >
        <h2 className="text-4xl md:text-5xl font-bold text-center text-white mb-4">
          {section.title}{' '}
          <span className="bg-gradient-to-r from-purple-400 to-teal-400 bg-clip-text text-transparent">{section.highlight}</span>
        </h2>
        <p className="text-purple-200 text-center max-w-2xl mx-auto mb-12">{section.subtitle}</p>
        {children}
      </div>
    </section>
  );
};

export default SectionShell;
