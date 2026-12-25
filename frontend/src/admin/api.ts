import axios from 'axios';

// Same address as the site, so the session cookie is sent and cannot be used from elsewhere.
export const api = axios.create({ baseURL: '/api/admin', timeout: 30000 });

let csrf = '';
export const setCsrf = (token: string) => { csrf = token; };

api.interceptors.request.use((config) => {
  if (csrf) config.headers['X-CSRF-Token'] = csrf;
  return config;
});

export const onSignedOut = (handler: () => void) => {
  const id = api.interceptors.response.use(undefined, (err) => {
    if (err.response?.status === 401 && err.config?.url !== '/login') handler();
    return Promise.reject(err);
  });
  return () => api.interceptors.response.eject(id);
};

export const errorText = (err: unknown) =>
  (axios.isAxiosError(err) && err.response?.data?.message) || 'Could not reach the server.';
export const errorField = (err: unknown): string =>
  (axios.isAxiosError(err) && err.response?.data?.field) || '';

export interface Field {
  name: string; label: string; type: string; required?: boolean; options?: string[]; fields?: Field[]; ref?: string; percentOf?: string;
}
export interface Collection {
  label: string; group: string; help?: string; titleField: string; fields: Field[];
}
export interface Schema {
  settings: { group: string; fields: Field[] }[];
  collections: Record<string, Collection>;
}
export type Values = Record<string, unknown>;
export interface Item { id: string; order: number; published: boolean; data: Values; updatedAt?: string }
export interface Message {
  id: string; name: string; email: string; subject: string; message: string; read: boolean; createdAt: string;
}
export interface MediaFile {
  id: string; filename: string; contentType: string; size: number; alt: string; url: string; createdAt: string;
}
export interface Page<T> { items: T[]; total: number }

// Large photos are shrunk in the browser so uploads stay small and pages stay fast.
async function shrink(file: File): Promise<Blob> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size < 300_000) return file;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/webp', 0.85));
  return blob && blob.size < file.size ? blob : file;
}

export async function upload(file: File, replaceId?: string): Promise<MediaFile> {
  const body = await shrink(file);
  const config = { params: { filename: file.name }, headers: { 'Content-Type': body.type }, timeout: 90000 };
  const { data } = replaceId
    ? await api.put(`/media/${replaceId}/file`, body, config)
    : await api.post('/media', body, config);
  return data;
}

export const IMAGE_TYPES = 'image/jpeg,image/png,image/webp,image/gif';
