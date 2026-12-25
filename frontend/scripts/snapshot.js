// After a build: copies the latest content into dist/ as an offline fallback and
// fills in the home page's preview tags. A build never fails because of this.
import { readFile, writeFile } from 'node:fs/promises';
import { API_ORIGIN, injectMeta } from '../seo.js';

const get = async (path) => {
  const res = await fetch(`${process.env.SNAPSHOT_API ?? API_ORIGIN}${path}`, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`${path} answered ${res.status}`);
  return res.json();
};

try {
  const content = await get('/api/content');
  if (!content.collections?.navigation) throw new Error('the API has not been upgraded yet');
  await writeFile('dist/content.json', JSON.stringify(content));
  const file = 'dist/index.html';
  await writeFile(file, injectMeta(await readFile(file, 'utf8'), await get('/api/seo?path=/')));
  console.log('Snapshot: content and home page tags updated');
} catch (err) {
  console.log(`Snapshot skipped (${err.message}); the committed fallback is used`);
}
