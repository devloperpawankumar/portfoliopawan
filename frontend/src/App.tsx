import { lazy, Suspense, useEffect } from 'react';
import type { ReactElement } from 'react';
import Loader from './components/Loader';
import Navigation from './components/Navigation';
import WhatsAppButton from './components/WhatsAppButton';
import Hero from './components/Hero';
import About from './components/About';
import Resume from './components/Resume';
import Projects from './components/Projects';
import Contact from './components/Contact';
import Footer from './components/Footer';
import Now from './components/sections/Now';
import Updates from './components/sections/Updates';
import Testimonials from './components/sections/Testimonials';
import Custom from './components/sections/Custom';
import { asset } from './config';
import { ContentContext, useLoadContent } from './content/useContent';
import type { Content, Section } from './content/types';

const AdminApp = lazy(() => import('./admin/AdminApp'));

const components: Record<string, (props: { section: Section }) => ReactElement> = {
  hero: Hero, about: About, now: Now, updates: Updates, resume: Resume,
  projects: Projects, testimonials: Testimonials, contact: Contact, custom: Custom,
};

// A section with nothing to show is left out of the page and the menu.
function hasContent(section: Section, { collections }: Content) {
  switch (section.type) {
    case 'now': return collections.current.length > 0;
    case 'updates': return collections.updates.length > 0;
    case 'testimonials': return collections.testimonials.length > 0;
    case 'projects': return collections.projects.length > 0;
    case 'custom': return collections.blocks.some((b) => b.section === section.slug);
    default: return true;
  }
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(' ');

function Portfolio() {
  const { content, failed } = useLoadContent();

  useEffect(() => {
    if (!content) return;
    const { siteTitle, favicon, accentFrom, accentTo } = content.settings;
    document.title = siteTitle;
    if (favicon) document.querySelector<HTMLLinkElement>('link[rel="icon"]')?.setAttribute('href', asset(favicon));
    if (accentFrom) document.documentElement.style.setProperty('--accent', rgb(accentFrom));
    if (accentTo) document.documentElement.style.setProperty('--accent2', rgb(accentTo));
  }, [content]);

  if (failed) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center gap-4">
        <p>Could not load the portfolio.</p>
        <button onClick={() => location.reload()} className="bg-white/10 px-6 py-2 rounded-full">Try again</button>
      </div>
    );
  }
  if (!content) return <Loader />;

  const sections = content.collections.sections.filter((s) => components[s.type] && hasContent(s, content));

  return (
    <ContentContext.Provider value={content}>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <Navigation sections={sections} />
        <WhatsAppButton />
        <main>
          {sections.map((section) => {
            const Component = components[section.type];
            return <Component key={section.id} section={section} />;
          })}
        </main>
        <Footer sections={sections} />
      </div>
    </ContentContext.Provider>
  );
}

export default function App() {
  if (/^\/admin(\/|$)/.test(window.location.pathname)) {
    return (
      <Suspense fallback={<Loader />}>
        <AdminApp />
      </Suspense>
    );
  }
  return <Portfolio />;
}
