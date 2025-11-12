import api from './axios';

export interface ContentDto {
  id: number;
  title: string;
  summary?: string | null;
  body?: string | null;
  category_id: number | null;
  author_id: number | null;
  url?: string | null;
  icon_url?: string | null;
  is_admin_only: boolean;
  sort_order: number;
}

interface ContentPayload {
  title: string;
  summary?: string | null;
  body?: string | null;
  category_id: number;
  author_id?: number | null;
  url: string;
  icon_url?: string | null;
  is_admin_only?: boolean;
  sort_order?: number | null;
}

export async function listContents(params?: { category_id?: number }) {
  const res = await api.get<ContentDto[]>('/api/contents/', { params });
  return res.data;
}

export async function createContent(payload: ContentPayload) {
  const res = await api.post<ContentDto>('/api/contents/', payload);
  return res.data;
}

export async function updateContent(id: number, payload: Partial<ContentPayload>) {
  const res = await api.put<ContentDto>(`/api/contents/${id}`, payload);
  return res.data;
}

export async function deleteContent(id: number) {
  await api.delete(`/api/contents/${id}`);
}
