// Public requests may go to another address; the admin always uses this one (see vercel.json).
export const API_URL: string = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

// Files kept in the database are served by the API; everything else is used as is.
export const asset = (url?: string) => (url?.startsWith('/api/') ? `${API_URL}${url}` : url ?? '');

// Cloudinary can resize and pick the best format on the fly.
export const sized = (url: string, width: number) =>
  url.includes('res.cloudinary.com') ? url.replace('/upload/', `/upload/f_auto,q_auto,c_limit,w_${width}/`) : asset(url);
