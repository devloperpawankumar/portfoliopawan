import { useState } from 'react';
import SectionShell from '../SectionShell';
import SmartLink from '../SmartLink';
import { asset } from '../../config';
import { useContent } from '../../content/useContent';
import type { Section } from '../../content/types';

const PAGE = 4;

const formatDate = (date: string) => {
  const parsed = new Date(`${date}T00:00:00`);
  return Number.isNaN(parsed.getTime()) ? date : parsed.toLocaleDateString(undefined, { dateStyle: 'medium' });
};

const Updates = ({ section }: { section: Section }) => {
  const { updates } = useContent().collections;
  const [count, setCount] = useState(PAGE);

  return (
    <SectionShell section={section} shaded>
      <ol className="max-w-3xl mx-auto border-l-2 border-accent/30 space-y-8">
        {updates.slice(0, count).map((item) => (
          <li key={item.id} className="relative pl-8">
            <span className="absolute -left-[7px] top-2 w-3 h-3 rounded-full bg-gradient-to-r from-accent to-accent2" />
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
              <div className="flex flex-wrap items-center gap-3 text-sm text-purple-300 mb-2">
                {item.date && <time dateTime={item.date}>{formatDate(item.date)}</time>}
                {item.tag && <span className="bg-accent/20 border border-accent/30 rounded-full px-2 py-0.5 text-xs">{item.tag}</span>}
              </div>
              <h3 className="text-xl font-bold text-white mb-2">{item.title}</h3>
              <p className="text-purple-200 whitespace-pre-line">{item.body}</p>
              {item.image && <img src={asset(item.image)} alt="" loading="lazy" className="rounded-xl mt-4 max-h-80 w-full object-cover" />}
              {item.link && <SmartLink url={item.link} className="inline-block text-sm text-white mt-3 underline">Read more</SmartLink>}
            </div>
          </li>
        ))}
      </ol>
      {updates.length > count && (
        <div className="text-center mt-8">
          <button onClick={() => setCount(count + PAGE)} className="bg-white/10 text-white px-6 py-2 rounded-full hover:bg-white/20">
            Show older
          </button>
        </div>
      )}
    </SectionShell>
  );
};

export default Updates;
