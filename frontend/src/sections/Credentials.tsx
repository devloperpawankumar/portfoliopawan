import { ArrowUpRight } from 'lucide-react';
import Img from '../components/ui/Img';
import Section from '../components/ui/Section';
import SmartLink from '../components/ui/SmartLink';
import { useContent } from '../content/useContent';
import type { Section as SectionData } from '../content/types';

// Used for both achievements and certifications.
const Credentials = ({ section }: { section: SectionData }) => {
  const items = useContent().collections[section.type as 'achievements' | 'certifications'];

  return (
    <Section section={section}>
      <ul className="divide-y divide-line border-y border-line">
        {items.map((item) => (
          <li key={item.id} className="flex flex-col gap-2 py-5 sm:flex-row sm:gap-6">
            <p className="w-20 shrink-0 font-mono text-xs text-muted sm:pt-1.5">{item.date}</p>
            <div className="flex-1">
              <h3 className="font-semibold">{item.title}</h3>
              <p className="text-sm text-muted">{item.issuer}</p>
              {item.description && <p className="mt-2 text-sm text-muted">{item.description}</p>}
              {item.link && <SmartLink url={item.link} className="text-link mt-2 inline-flex items-center gap-1 text-sm">Verify <ArrowUpRight className="h-4 w-4" /></SmartLink>}
            </div>
            {item.image && <Img src={item.image} alt={item.title} width={240} className="h-20 w-28 rounded-md border border-line object-cover" />}
          </li>
        ))}
      </ul>
    </Section>
  );
};

export default Credentials;
