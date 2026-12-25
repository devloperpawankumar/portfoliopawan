import { useState } from 'react';
import PostCard from '../components/ui/PostCard';
import { useContent } from '../content/useContent';
import { useMeta } from '../lib/meta';

const PAGE = 9;

const Blog = () => {
  const { settings, collections: { posts, postCategories, tags } } = useContent();
  const [filter, setFilter] = useState('');
  const [query, setQuery] = useState('');
  const [count, setCount] = useState(PAGE);
  useMeta(`Blog | ${settings.heroName}`);

  const options = [...postCategories, ...tags].filter((o) => posts.some((p) => p.categoryId === o.id || p.tagIds?.includes(o.id)));
  const text = query.trim().toLowerCase();
  const shown = posts.filter((p) =>
    (!filter || p.categoryId === filter || p.tagIds?.includes(filter)) &&
    (!text || `${p.title} ${p.excerpt}`.toLowerCase().includes(text)));

  return (
    <div className="wrap py-16">
      <p className="eyebrow mb-3">Writing</p>
      <h1 className="text-4xl font-semibold sm:text-5xl">Articles</h1>

      {posts.length === 0 ? (
        <p className="mt-8 text-muted">No articles yet. Please check back soon.</p>
      ) : (
        <>
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter articles">
              {[{ id: '', title: 'All' }, ...options].map((o) => (
                <button key={o.id} onClick={() => setFilter(o.id)} aria-pressed={filter === o.id}
                  className={`rounded-lg border px-3.5 py-1.5 text-sm transition ${filter === o.id ? 'border-accent bg-accent/10 text-accent' : 'border-line text-muted hover:text-fg'}`}>
                  {o.title}
                </button>
              ))}
            </div>
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search articles" aria-label="Search articles" className="field sm:max-w-xs" />
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {shown.slice(0, count).map((post) => <PostCard key={post.id} post={post} />)}
          </div>
          {shown.length === 0 && <p className="mt-8 text-muted">No articles match.</p>}
          {shown.length > count && <button onClick={() => setCount(count + PAGE)} className="btn-secondary mt-8">Show more</button>}
        </>
      )}
    </div>
  );
};

export default Blog;
