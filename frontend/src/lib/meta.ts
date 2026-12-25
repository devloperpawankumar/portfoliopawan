import { useEffect } from 'react';

// Updates the tab title and description as the visitor moves between pages.
// Link previews and search engines get theirs from api/render.js.
export function useMeta(title?: string, description?: string) {
  useEffect(() => {
    if (title) document.title = title;
    if (description) document.querySelector('meta[name="description"]')?.setAttribute('content', description);
  }, [title, description]);
}
