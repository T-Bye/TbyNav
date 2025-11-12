import api, { tokenStore } from './axios';

export async function login(username: string, password: string) {
  const form = new URLSearchParams();
  form.set('username', username);
  form.set('password', password);
  const res = await api.post('/api/auth/login', form, { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
  tokenStore.set(res.data.access_token);
  return res.data;
}

export async function me() {
  const res = await api.get('/api/auth/me');
  return res.data as { id: number; username: string; email: string; is_admin: boolean };
}

export function logout() {
  tokenStore.clear();
}
