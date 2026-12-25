import { Link } from 'react-router-dom';
import { useMeta } from '../lib/meta';

const NotFound = () => {
  useMeta('Page not found');
  return (
    <div className="wrap py-32 text-center">
      <p className="eyebrow mb-3">404</p>
      <h1 className="text-4xl font-semibold">Page not found</h1>
      <p className="mt-4 text-muted">The page may have moved or been removed.</p>
      <Link to="/" className="btn-primary mt-8">Back to home</Link>
    </div>
  );
};

export default NotFound;
