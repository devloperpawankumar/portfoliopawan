import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import PostCard from '../components/ui/PostCard';
import Section from '../components/ui/Section';
import { useContent } from '../content/useContent';
import type { Section as SectionData } from '../content/types';

const Writing = ({ section }: { section: SectionData }) => {
  const { posts } = useContent().collections;

  return (
    <Section section={section} wide>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts.slice(0, 3).map((post) => <PostCard key={post.id} post={post} />)}
      </div>
      <Link to="/blog" className="btn-secondary mt-10">All articles <ArrowRight className="h-4 w-4" /></Link>
    </Section>
  );
};

export default Writing;
