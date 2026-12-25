import Section from '../components/ui/Section';
import { icon } from '../content/icons';
import { useContent } from '../content/useContent';
import type { Section as SectionData } from '../content/types';

const Skills = ({ section }: { section: SectionData }) => {
  const { skills } = useContent().collections;

  return (
    <Section section={section}>
      <div className="grid gap-4 sm:grid-cols-2">
        {skills.map((group) => {
          const Icon = icon(group.icon);
          return (
            <div key={group.id} className="card p-5">
              <h3 className="mb-4 flex items-center gap-3 font-semibold"><Icon className="h-5 w-5 text-accent" /> {group.name}</h3>
              <ul className="flex flex-wrap gap-1.5">{group.items.map((item) => <li key={item} className="chip">{item}</li>)}</ul>
            </div>
          );
        })}
      </div>
    </Section>
  );
};

export default Skills;
