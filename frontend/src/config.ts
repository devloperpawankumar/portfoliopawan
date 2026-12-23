export const API_URL: string = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

// Files uploaded to the database are served by the API; everything else is used as is.
export const asset = (url?: string) => (url?.startsWith('/api/') ? `${API_URL}${url}` : url ?? '');
