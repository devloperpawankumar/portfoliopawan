import { useEffect, useState } from 'react';
import { Download, Menu, Moon, Sun, X } from 'lucide-react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import Img from '../ui/Img';
import NewsPopup from '../ui/NewsPopup';
import WhatsAppIcon from '../ui/WhatsAppIcon';
import SmartLink from '../ui/SmartLink';
import SocialLinks from './SocialLinks';
import { asset } from '../../config';
import { useContent } from '../../content/useContent';
import { useTheme } from '../../lib/theme';
import { track } from '../../lib/track';
import { useActiveSection } from '../../lib/useActiveSection';

function Brand() {
  const { brand, logo, heroName } = useContent().settings;
  return (
    <Link to="/" className="font-display text-base font-semibold" aria-label={`${heroName}, home`}>
      {logo ? <Img src={logo} alt={brand} eager width={200} className="h-7 w-auto" /> : brand}
    </Link>
  );
}

// Moves to the section named in the address, or to the top of a new page.
function useScrollToHash() {
  const { pathname, hash, key } = useLocation();
  useEffect(() => {
    if (!hash) {
      // Newer browsers return a promise here, which React must not receive.
      window.scrollTo(0, 0);
      return;
    }
    const timer = setTimeout(() => document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView(), 50);
    return () => clearTimeout(timer);
  }, [pathname, hash, key]);
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const onAccent = (hex: string) => {
  const [r, g, b] = rgb(hex);
  return r * 0.299 + g * 0.587 + b * 0.114 > 150 ? '13 14 17' : '255 255 255';
};
const accentRule = (selector: string, hex: string) =>
  /^#[0-9a-f]{6}$/i.test(hex) ? `${selector}{--accent:${rgb(hex).join(' ')};--on-accent:${onAccent(hex)}}` : '';

const Layout = () => {
  const { settings: s, collections } = useContent();
  const { dark, toggle } = useTheme(s.defaultTheme);
  const [open, setOpen] = useState(false);
  useScrollToHash();

  const { pathname, key } = useLocation();
  useEffect(() => { setOpen(false); }, [key]);
  // Jumping between sections of a page is not another view.
  useEffect(() => { track('view', pathname); }, [pathname]);

  useEffect(() => {
    if (s.favicon) document.querySelector('link[rel="icon"]')?.setAttribute('href', asset(s.favicon));
  }, [s.favicon]);

  const active = useActiveSection(pathname === '/');
  const current = (url: string) => (url.includes('#')
    ? active !== '' && url === `/#${active}`
    : url !== '/' && (pathname.startsWith(url) || (url === `/${active}`)));
  // An empty blog is not worth a place in the menu; it appears with the first article.
  const links = collections.navigation.filter((item) => item.url !== '/blog' || collections.posts.length > 0).map((item) => (
    <li key={item.id}>
      <SmartLink url={item.url} className={`block border-b-2 py-2 text-[15px] transition hover:text-fg lg:py-1 ${current(item.url) ? 'border-accent font-medium text-fg' : 'border-transparent text-fg/75'}`}>
        {item.label}
      </SmartLink>
    </li>
  ));
  const cv = (className: string) => s.resumeFile && (
    <a href={asset(s.resumeFile)} onClick={() => track('cv')} download target="_blank" rel="noopener noreferrer" className={className}>
      <Download className="h-4 w-4" /> Download CV
    </a>
  );

  return (
    <div className="flex min-h-screen flex-col">
      <style>{accentRule(':root', s.accentColor) + accentRule(':root.dark', s.accentColorDark)}</style>
      <a href="#main" className="sr-only z-50 rounded-lg bg-accent px-4 py-2 text-on-accent focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>

      <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur">
        <nav aria-label="Main" className="wrap flex h-16 items-center justify-between gap-4">
          <Brand />
          <div className="flex items-center gap-2">
            <ul className="mr-3 hidden items-center gap-7 lg:flex">{links}</ul>
            <button onClick={toggle} className="rounded-lg p-2 text-muted hover:text-fg" aria-label={dark ? 'Use light theme' : 'Use dark theme'}>
              {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            {cv('btn-primary hidden px-3 py-1.5 sm:inline-flex')}
            <button onClick={() => setOpen(!open)} className="rounded-lg p-2 lg:hidden" aria-label="Menu" aria-expanded={open} aria-controls="mobile-menu">
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>
        {open && (
          <div id="mobile-menu" className="wrap border-t border-line py-2 lg:hidden">
            <ul>{links}</ul>
            {cv('btn-primary my-2 sm:hidden')}
          </div>
        )}
      </header>

      <main id="main" className="flex-1">
        <Outlet />
      </main>

      <NewsPopup />

      <footer className="border-t border-line py-12">
        <div className="wrap flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-sm">
            <Brand />
            <p className="mt-3 text-sm text-muted">{s.footerText}</p>
          </div>
          <SocialLinks />
        </div>
        <p className="wrap mt-8 text-xs text-muted">{s.copyright.replace('{year}', String(new Date().getFullYear()))}</p>
      </footer>

      {s.whatsappNumber && (
        <a
          href={`https://wa.me/${s.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(s.whatsappMessage)}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="fixed bottom-5 right-5 z-30 flex h-12 w-12 items-center justify-center rounded-full bg-[#25d366] text-white shadow-lift transition hover:scale-105"
        >
          <WhatsAppIcon className="h-7 w-7" />
        </a>
      )}
    </div>
  );
};

export default Layout;
