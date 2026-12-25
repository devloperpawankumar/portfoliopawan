import Img from '../components/ui/Img';
import Section from '../components/ui/Section';
import { useContent } from '../content/useContent';
import { paragraphs } from '../lib/format';
import type { Section as SectionData } from '../content/types';

const About = ({ section }: { section: SectionData }) => {
  const { settings: s } = useContent();
  // The photo is already in the hero when there is no separate profile photo.
  const photo = s.heroImage ? s.aboutImage : '';

  return (
    <Section section={section}>
      {s.aboutHeading && <h3 className="mb-5 text-xl font-semibold">{s.aboutHeading}</h3>}
      <div className="space-y-4 leading-7 text-muted">
        {paragraphs(s.aboutText).map((text, i) => <p key={i}>{text}</p>)}
      </div>

      {s.aboutFocus && (
        <div className="card mt-8 p-5">
          <p className="eyebrow mb-2">Current focus</p>
          <p className="whitespace-pre-line">{s.aboutFocus}</p>
        </div>
      )}
      {s.aboutInterests && s.aboutInterests.length > 0 && (
        <div className="mt-8">
          <p className="eyebrow mb-3">Interests</p>
          <ul className="flex flex-wrap gap-2">{s.aboutInterests.map((i) => <li key={i} className="chip">{i}</li>)}</ul>
        </div>
      )}
      {photo && (
        <figure className="mt-8">
          <Img src={photo} alt={s.badgeTitle || s.heroName} width={900} className="w-full rounded-xl border border-line object-cover" />
          {s.badgeTitle && (
            <figcaption className="mt-3 text-sm text-muted">
              <strong className="font-medium text-fg">{s.badgeTitle}</strong>
              {[s.badgeSubtitle, s.badgeNote].filter(Boolean).map((t) => ` · ${t}`)}
            </figcaption>
          )}
        </figure>
      )}
    </Section>
  );
};

export default About;
