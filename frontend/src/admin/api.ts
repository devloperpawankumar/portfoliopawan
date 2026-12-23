import axios from 'axios';
import { API_URL } from '../config';

const TOKEN_KEY = 'portfolio-admin-token';
export const getToken = () => sessionStorage.getItem(TOKEN_KEY);
export const setToken = (token: string | null) =>
  token ? sessionStorage.setItem(TOKEN_KEY, token) : sessionStorage.removeItem(TOKEN_KEY);

export const api = axios.create({ baseURL: `${API_URL}/api/admin`, timeout: 30000 });

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const onSignedOut = (handler: () => void) => {
  const id = api.interceptors.response.use(undefined, (err) => {
    if (err.response?.status === 401 && getToken()) {
      setToken(null);
      handler();
    }
    return Promise.reject(err);
  });
  return () => api.interceptors.response.eject(id);
};

export const errorText = (err: unknown) =>
  (axios.isAxiosError(err) && err.response?.data?.message) || 'Could not reach the server.';

export interface Field {
  name: string; label: string; type: string; required?: boolean; options?: string[]; fields?: Field[];
}
export interface Collection { label: string; help?: string; titleField: string; fields: Field[] }
export interface Schema {
  settings: { group: string; fields: Field[] }[];
  collections: Record<string, Collection>;
}
export type Values = Record<string, unknown>;
export interface Item { id: string; order: number; published: boolean; data: Values }
export interface Message {
  id: string; name: string; email: string; subject: string; message: string; read: boolean; createdAt: string;
}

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

export async function upload(file: File): Promise<string> {
  const body = await shrink(file);
  const { data } = await api.post('/media', body, {
    params: { filename: file.name },
    headers: { 'Content-Type': body.type },
  });
  return data.url;
}
