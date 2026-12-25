import { Link } from 'react-router-dom';
import Img from './Img';
import { formatDate } from '../../lib/format';
import type { Post } from '../../content/types';

const PostCard = ({ post }: { post: Post }) => (
  <article className="card card-hover overflow-hidden">
    <Link to={`/blog/${post.slug}`} className="block h-full">
      {post.cover && <Img src={post.cover} alt="" width={640} className="aspect-[16/9] w-full border-b border-line object-cover" />}
      <div className="p-5">
        <p className="font-mono text-xs text-muted">
          {post.publishedAt && <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>} · {post.readingMinutes} min read
        </p>
        <h3 className="mt-2 text-lg font-semibold">{post.title}</h3>
        <p className="mt-2 line-clamp-3 text-sm text-muted">{post.excerpt}</p>
      </div>
    </Link>
  </article>
);

export default PostCard;
