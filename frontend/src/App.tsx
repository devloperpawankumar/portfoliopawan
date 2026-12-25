import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import ErrorBoundary from './components/ui/ErrorBoundary';
import Layout from './components/layout/Layout';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import Projects from './pages/Projects';
import ProjectDetail from './pages/ProjectDetail';
import { ContentContext, useLoadContent } from './content/useContent';

const Blog = lazy(() => import('./pages/Blog'));
const BlogPost = lazy(() => import('./pages/BlogPost'));
const AdminApp = lazy(() => import('./admin/AdminApp'));

const Loading = () => (
  <div role="status" aria-label="Loading" className="flex min-h-screen items-center justify-center">
    <div className="h-8 w-8 animate-spin rounded-full border-2 border-line border-t-accent" />
  </div>
);

function Portfolio() {
  const { content, failed } = useLoadContent();

  if (failed) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <p>Could not load the portfolio.</p>
        <button onClick={() => location.reload()} className="btn-secondary">Try again</button>
      </div>
    );
  }
  if (!content) return <Loading />;

  return (
    <ContentContext.Provider value={content}>
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="projects" element={<Projects />} />
            <Route path="projects/:slug" element={<ProjectDetail />} />
            <Route path="blog" element={<Blog />} />
            <Route path="blog/:slug" element={<BlogPost />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </ContentContext.Provider>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route path="/admin/*" element={<Suspense fallback={<Loading />}><AdminApp /></Suspense>} />
          <Route path="*" element={<Portfolio />} />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
