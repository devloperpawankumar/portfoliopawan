import SectionShell from '../SectionShell';
import SmartLink from '../SmartLink';
import { asset } from '../../config';
import { useContent } from '../../content/useContent';
import type { Section } from '../../content/types';

const Custom = ({ section }: { section: Section }) => {
  const blocks = useContent().collections.blocks.filter((b) => b.section === section.slug);

  return (
    <SectionShell section={section}>
      <div className="flex flex-wrap justify-center gap-6">
        {blocks.map((block) => (
          <article key={block.id} className="w-full md:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)] bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 hover:bg-white/10 transition-colors">
            {block.image && <img src={asset(block.image)} alt="" loading="lazy" className="w-full h-40 object-cover rounded-xl mb-4" />}
            <h3 className="text-xl font-bold text-white mb-2">{block.title}</h3>
            <p className="text-purple-200 text-sm whitespace-pre-line">{block.body}</p>
            {block.linkUrl && (
              <SmartLink url={block.linkUrl} className="inline-block text-sm text-white mt-4 underline">
                {block.linkLabel || 'Open'}
              </SmartLink>
            )}
          </article>
        ))}
      </div>
    </SectionShell>
  );
};

export default Custom;
