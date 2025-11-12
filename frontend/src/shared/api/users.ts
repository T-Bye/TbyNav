import api from './axios';

export interface UserDto {
  id: number;
  username: string;
  email: string;
  is_admin: boolean;
}

export async function updateUser(id: number, payload: Partial<{ username: string; email: string; password: string; is_admin: boolean }>) {
  const res = await api.put<UserDto>(`/api/users/${id}`, payload);
  return res.data;
}
