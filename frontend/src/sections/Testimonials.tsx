import Img from '../components/ui/Img';
import Section from '../components/ui/Section';
import { useContent } from '../content/useContent';
import type { Section as SectionData } from '../content/types';

const Testimonials = ({ section }: { section: SectionData }) => {
  const { testimonials } = useContent().collections;

  return (
    <Section section={section}>
      <div className="grid gap-4 sm:grid-cols-2">
        {testimonials.map((item) => (
          <figure key={item.id} className="card flex flex-col p-5">
            <blockquote className="whitespace-pre-line leading-7">“{item.quote}”</blockquote>
            <figcaption className="mt-auto flex items-center gap-3 pt-5">
              {item.image && <Img src={item.image} alt="" width={96} className="h-10 w-10 rounded-full object-cover" />}
              <div>
                <p className="text-sm font-semibold">{item.name}</p>
                <p className="text-xs text-muted">{[item.role, item.company].filter(Boolean).join(', ')}</p>
              </div>
            </figcaption>
          </figure>
        ))}
      </div>
    </Section>
  );
};

export default Testimonials;
