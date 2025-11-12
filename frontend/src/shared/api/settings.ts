import api from './axios';

export interface SettingDto {
  id: number;
  key: string;
  value: string | null;
}

export async function listSettings() {
  const res = await api.get<SettingDto[]>('/api/settings/');
  return res.data;
}

export async function createSetting(payload: { key: string; value: string | null }) {
  const res = await api.post<SettingDto>('/api/settings/', payload);
  return res.data;
}

export async function updateSetting(id: number, payload: Partial<{ key: string; value: string | null }>) {
  const res = await api.put<SettingDto>(`/api/settings/${id}`, payload);
  return res.data;
}

export async function upsertSetting(key: string, value: string | null) {
  const settings = await listSettings();
  const existing = settings.find((item) => item.key === key);
  if (existing) {
    return updateSetting(existing.id, { value });
  }
  return createSetting({ key, value });
}
