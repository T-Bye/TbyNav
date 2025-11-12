import api from './axios';

export interface CategoryDto {
  id: number;
  name: string;
  description?: string | null;
  sort_order: number;
  is_admin_only: boolean;
}

interface CategoryPayload {
  name: string;
  description?: string | null;
  sort_order?: number | null;
  is_admin_only?: boolean | null;
}

export async function listCategories() {
  const res = await api.get<CategoryDto[]>('/api/categories/');
  return res.data;
}

export async function createCategory(payload: CategoryPayload) {
  const res = await api.post<CategoryDto>('/api/categories/', payload);
  return res.data;
}

export async function updateCategory(id: number, payload: Partial<CategoryPayload>) {
  const res = await api.put<CategoryDto>(`/api/categories/${id}`, payload);
  return res.data;
}

export async function deleteCategory(id: number) {
  await api.delete(`/api/categories/${id}`);
}
