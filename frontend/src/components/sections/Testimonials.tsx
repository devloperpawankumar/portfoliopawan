import SectionShell from '../SectionShell';
import { asset } from '../../config';
import { useContent } from '../../content/useContent';
import type { Section } from '../../content/types';

const Testimonials = ({ section }: { section: Section }) => {
  const { testimonials } = useContent().collections;

  return (
    <SectionShell section={section}>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {testimonials.map((item) => (
          <figure key={item.id} className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
            <blockquote className="text-purple-100 whitespace-pre-line mb-4">“{item.quote}”</blockquote>
            <figcaption className="flex items-center gap-3">
              {item.image && <img src={asset(item.image)} alt="" loading="lazy" className="w-12 h-12 rounded-full object-cover" />}
              <div>
                <p className="text-white font-semibold">{item.name}</p>
                <p className="text-purple-300 text-sm">{item.role}</p>
              </div>
            </figcaption>
          </figure>
        ))}
      </div>
    </SectionShell>
  );
};

export default Testimonials;
