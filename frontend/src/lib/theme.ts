import { useEffect, useState } from 'react';

export function useTheme(defaultTheme?: string) {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));

  useEffect(() => {
    // The site's default only counts until the visitor picks a theme.
    if (!localStorage.getItem('theme') && (defaultTheme === 'light' || defaultTheme === 'dark')) {
      setDark(defaultTheme === 'dark');
    }
  }, [defaultTheme]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  const toggle = () => {
    localStorage.setItem('theme', dark ? 'light' : 'dark');
    setDark(!dark);
  };

  return { dark, toggle };
}
