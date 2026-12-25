import { useState } from 'react';
import Img from '../components/ui/Img';
import Section from '../components/ui/Section';
import SmartLink from '../components/ui/SmartLink';
import { useContent } from '../content/useContent';
import { formatDate } from '../lib/format';
import type { Section as SectionData } from '../content/types';

const PAGE = 4;

const Updates = ({ section }: { section: SectionData }) => {
  const { updates } = useContent().collections;
  const [count, setCount] = useState(PAGE);

  return (
    <Section section={section}>
      <ul className="divide-y divide-line border-y border-line">
        {updates.slice(0, count).map((item) => (
          <li key={item.id} className="py-6">
            <p className="flex flex-wrap items-center gap-3 font-mono text-xs text-muted">
              {item.date && <time dateTime={item.date}>{formatDate(item.date)}</time>}
              {item.tag && <span className="chip">{item.tag}</span>}
            </p>
            <h3 className="mt-2 text-lg font-semibold">{item.title}</h3>
            {item.body && <p className="mt-2 whitespace-pre-line text-muted">{item.body}</p>}
            {item.image && <Img src={item.image} alt="" className="mt-4 max-h-80 w-full rounded-lg object-cover" />}
            {item.link && <SmartLink url={item.link} className="text-link mt-2 inline-block text-sm">Read more</SmartLink>}
          </li>
        ))}
      </ul>
      {updates.length > count && <button onClick={() => setCount(count + PAGE)} className="btn-secondary mt-6">Show older</button>}
    </Section>
  );
};

export default Updates;
