import { ArrowUpRight } from 'lucide-react';
import Img from '../components/ui/Img';
import Section from '../components/ui/Section';
import SmartLink from '../components/ui/SmartLink';
import { useContent } from '../content/useContent';
import type { Section as SectionData } from '../content/types';

const Experience = ({ section }: { section: SectionData }) => {
  const { experience } = useContent().collections;

  return (
    <Section section={section}>
      <ol className="border-l border-line">
        {experience.map((job) => {
          const end = job.current ? 'Present' : job.endDate;
          const period = [job.startDate, end].filter(Boolean).join(' – ');
          return (
            <li key={job.id} className="relative pb-10 pl-8 last:pb-0">
              <span className={`absolute -left-[5px] top-2 h-2.5 w-2.5 rounded-full ${job.current ? 'bg-accent ring-4 ring-accent/20' : 'bg-line'}`} />
              <p className="font-mono text-xs text-muted">{[period, job.employmentType, job.location].filter(Boolean).join(' · ')}</p>
              <div className="mt-2 flex items-center gap-3">
                {job.logo && <Img src={job.logo} alt={`${job.company} logo`} width={80} className="h-9 w-9 rounded-md border border-line object-contain" />}
                <h3 className="text-lg font-semibold">{job.role} <span className="text-muted">· {job.company}</span></h3>
              </div>
              {job.description && <p className="mt-3 whitespace-pre-line text-muted">{job.description}</p>}
              {job.highlights.length > 0 && (
                <ul className="mt-3 list-disc space-y-1 pl-5 text-muted">{job.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
              )}
              {job.tech.length > 0 && <ul className="mt-3 flex flex-wrap gap-1.5">{job.tech.map((t) => <li key={t} className="chip">{t}</li>)}</ul>}
              {job.link && <SmartLink url={job.link} className="text-link mt-3 inline-flex items-center gap-1 text-sm">Visit <ArrowUpRight className="h-4 w-4" /></SmartLink>}
            </li>
          );
        })}
      </ol>
    </Section>
  );
};

export default Experience;
