import Img from '../components/ui/Img';
import Section from '../components/ui/Section';
import { useContent } from '../content/useContent';
import { percentage } from '../lib/format';
import type { Section as SectionData } from '../content/types';

const Education = ({ section }: { section: SectionData }) => {
  const { education } = useContent().collections;

  return (
    <Section section={section}>
      <ul className="space-y-4">
        {education.map((item) => (
          <li key={item.id} className="card flex gap-4 p-5">
            {item.logo && <Img src={item.logo} alt={`${item.institution} logo`} width={96} className="h-12 w-12 shrink-0 rounded-md object-contain" />}
            <div>
              <p className="font-mono text-xs text-muted">{[item.startYear, item.endYear].filter(Boolean).join(' – ')}</p>
              <h3 className="mt-1 text-lg font-semibold">{item.degree}</h3>
              <p className="text-muted">{item.institution}</p>
              {item.grade && <p className="mt-2 inline-block rounded-md bg-accent/10 px-2 py-0.5 text-sm font-medium text-accent">{item.grade}</p>}
              {percentage(item.marksObtained, item.marksTotal) && (
                <p className="mt-2 text-sm">
                  {/* A total of 10 or less is a grade point average. */}
                  {Number(item.marksTotal) <= 10 ? 'CGPA' : 'Marks'} {item.marksObtained} / {item.marksTotal}
                  {Number(item.marksTotal) > 10 && <span className="text-muted"> · {percentage(item.marksObtained, item.marksTotal)}</span>}
                </p>
              )}
              {item.description && <p className="mt-2 whitespace-pre-line text-sm text-muted">{item.description}</p>}
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
};

export default Education;
