export interface Card {
  id: number;
  title: string;
  url: string;
  icon: string | null;
  description: string;
  adminOnly: boolean;
  order: number;
  categoryId: number;
}

export interface Category {
  id: number;
  name: string;
  description?: string | null;
  order: number;
  adminOnly: boolean;
  cards: Card[];
}

export interface BlogInfo {
  title: string;
  description: string;
  url: string;
}

export interface SystemInfo {
  recordInfo: string;
  adminPassword: string;
}
