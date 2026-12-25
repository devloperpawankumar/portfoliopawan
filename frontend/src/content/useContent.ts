import { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { API_URL } from '../config';
import type { Content } from './types';

const CACHE_KEY = 'portfolio-content-v2';

const isContent = (data: unknown): data is Content =>
  Boolean((data as Content)?.settings?.heroName && (data as Content)?.collections?.navigation);

function readCache(): Content | null {
  try {
    const data = JSON.parse(localStorage.getItem(CACHE_KEY) ?? 'null');
    return isContent(data) ? data : null;
  } catch {
    return null;
  }
}

// Shows the last saved copy at once, then replaces it with the latest from the API.
export function useLoadContent() {
  const [content, setContent] = useState<Content | null>(readCache);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data } = await axios.get(`${API_URL}/api/content`, { timeout: 8000 });
        if (!isContent(data)) throw new Error('Unexpected response');
        localStorage.setItem(CACHE_KEY, JSON.stringify(data));
        if (active) setContent(data);
      } catch (err) {
        console.error('Could not load live content:', err);
        if (readCache()) return;
        try {
          const { data } = await axios.get('/content.json');
          if (!isContent(data)) throw new Error('Unexpected response');
          if (active) setContent(data);
        } catch {
          if (active) setFailed(true);
        }
      }
    })();
    return () => { active = false; };
  }, []);

  return { content, failed };
}

export const ContentContext = createContext<Content | null>(null);

export function useContent() {
  const content = useContext(ContentContext);
  if (!content) throw new Error('ContentContext is missing');
  return content;
}
