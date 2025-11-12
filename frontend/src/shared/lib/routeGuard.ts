const normalizePath = (path?: string) => {
  if (!path) return '/';
  const trimmed = path.replace(/\/+$/, '');
  return trimmed === '' ? '/' : trimmed;
};

const rawBase = import.meta.env.BASE_URL || '/';
const basePath = rawBase === '/' ? '' : rawBase.replace(/\/$/, '');

const withBase = (relative: string) => {
  const prefixed = relative.startsWith('/') ? relative : `/${relative}`;
  return `${basePath}${prefixed}` || '/';
};

const stripBase = (pathname: string) => {
  if (!basePath) {
    return pathname;
  }
  if (pathname.startsWith(basePath)) {
    const sliced = pathname.slice(basePath.length);
    return sliced.startsWith('/') ? sliced : `/${sliced}`;
  }
  return pathname;
};

const KNOWN_ROUTES = new Set(['/', '/index.html', '/admin', '/admin.html']);

export const enforceKnownRoute = () => {
  if (typeof window === 'undefined') return;

  const relativePath = normalizePath(stripBase(window.location.pathname));

  if (relativePath === '/404' || relativePath === '/404.html') {
    return;
  }

  if (KNOWN_ROUTES.has(relativePath)) {
    return;
  }

  window.location.replace(withBase('404.html'));
};
