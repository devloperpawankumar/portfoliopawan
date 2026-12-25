import { useEffect, useState } from 'react';
import axios from 'axios';
import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import Img from '../components/ui/Img';
import NotFound from './NotFound';
import { API_URL } from '../config';
import { useContent } from '../content/useContent';
import { formatDate } from '../lib/format';
import { useMeta } from '../lib/meta';
import type { Post } from '../content/types';

const BlogPost = () => {
  const { slug } = useParams();
  const { settings, collections } = useContent();
  const [post, setPost] = useState<Post | null>(null);
  const [error, setError] = useState<'' | 'missing' | 'failed'>('');
  useMeta(post ? post.seoTitle || `${post.title} | ${settings.heroName}` : undefined, post?.seoDescription || post?.excerpt);

  useEffect(() => {
    let active = true;
    setPost(null);
    setError('');
    axios.get(`${API_URL}/api/posts/${encodeURIComponent(slug!)}`, { timeout: 15000 }).then(
      (r) => active && setPost(r.data),
      (err) => active && setError(err.response?.status === 404 ? 'missing' : 'failed'),
    );
    return () => { active = false; };
  }, [slug]);

  if (error === 'missing') return <NotFound />;
  if (error) return <p role="alert" className="wrap py-24 text-muted">The article could not be loaded. Please refresh the page.</p>;
  if (!post) {
    return (
      <div role="status" aria-label="Loading article" className="wrap max-w-3xl animate-pulse space-y-4 py-16">
        <div className="h-10 w-3/4 rounded bg-line" /><div className="h-4 w-1/3 rounded bg-line" /><div className="h-64 rounded-xl bg-line" />
      </div>
    );
  }

  const category = collections.postCategories.find((c) => c.id === post.categoryId);
  const tags = collections.tags.filter((t) => post.tagIds?.includes(t.id));

  return (
    <article className="wrap max-w-3xl py-12">
      <Link to="/blog" className="inline-flex items-center gap-2 text-sm text-muted hover:text-fg"><ArrowLeft className="h-4 w-4" /> All articles</Link>
      <header className="mt-8">
        {category && <p className="eyebrow mb-3">{category.title}</p>}
        <h1 className="text-4xl font-semibold leading-tight">{post.title}</h1>
        <p className="mt-4 font-mono text-xs text-muted">
          {post.publishedAt && <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>} · {post.readingMinutes} min read
        </p>
      </header>
      {post.cover && <Img src={post.cover} alt="" eager width={1200} className="mt-8 w-full rounded-2xl border border-line" />}
      {/* The server cleans this HTML before saving it (backend/lib/validate.js). */}
      <div className="prose-body mt-10" dangerouslySetInnerHTML={{ __html: (post.body ?? '').replace(/src="\/api\//g, `src="${API_URL}/api/`) }} />
      {tags.length > 0 && <ul className="mt-10 flex flex-wrap gap-2 border-t border-line pt-6">{tags.map((t) => <li key={t.id} className="chip">#{t.title}</li>)}</ul>}
    </article>
  );
};

export default BlogPost;
