import { useEffect, useState } from 'react';

// The id of the section currently being read on the home page, for the menu to highlight.
export function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState('');

  useEffect(() => {
    if (!enabled) return;
    const update = () => {
      const sections = [...document.querySelectorAll('main section[id]')];
      // A short last section never reaches the top, so the end of the page selects it.
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const passed = sections.filter((s) => s.getBoundingClientRect().top <= window.innerHeight / 3);
      setActive((atEnd ? sections[sections.length - 1] : passed[passed.length - 1])?.id ?? '');
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [enabled]);

  return enabled ? active : '';
}
