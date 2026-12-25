import Img from '../components/ui/Img';
import Section from '../components/ui/Section';
import SmartLink from '../components/ui/SmartLink';
import { useContent } from '../content/useContent';
import type { Section as SectionData } from '../content/types';

const Custom = ({ section }: { section: SectionData }) => {
  const blocks = useContent().collections.blocks.filter((b) => b.section === section.slug);

  return (
    <Section section={section}>
      <div className="grid gap-4 sm:grid-cols-2">
        {blocks.map((block) => (
          <article key={block.id} className="card p-5">
            {block.image && <Img src={block.image} alt="" className="mb-4 h-40 w-full rounded-lg object-cover" />}
            <h3 className="font-semibold">{block.title}</h3>
            <p className="mt-2 whitespace-pre-line text-sm text-muted">{block.body}</p>
            {block.linkUrl && <SmartLink url={block.linkUrl} className="text-link mt-3 inline-block text-sm">{block.linkLabel || 'Open'}</SmartLink>}
          </article>
        ))}
      </div>
    </Section>
  );
};

export default Custom;
