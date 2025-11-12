import api from './axios';

export interface NavigationLink {
  id: number;
  title: string;
  summary?: string | null;
  url?: string | null;
  icon_url?: string | null;
  sort_order: number;
  is_admin_only: boolean;
}

export interface NavigationCategory {
  id: number;
  name: string;
  description?: string | null;
  sort_order: number;
  links: NavigationLink[];
  is_admin_only: boolean;
}

export interface NavigationResponse {
  categories: NavigationCategory[];
  blog: {
    title: string;
    description?: string | null;
    url?: string | null;
  };
  record_info?: string | null;
  footer: {
    text: string;
    link?: string | null;
  };
}

export async function fetchNavigation() {
  const res = await api.get<NavigationResponse>('/api/navigation/');
  return res.data;
}
