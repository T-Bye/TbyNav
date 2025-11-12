const FALLBACK_LOGO_DATA_URL =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="%23EDE9FE"/><path d="M20 32c0-6.627 5.373-12 12-12s12 5.373 12 12-5.373 12-12 12-12-5.373-12-12zm12-18C22.954 14 16 20.954 16 30s6.954 16 16 16 16-6.954 16-16S41.046 14 32 14zm0 9a7 7 0 1 1 0 14 7 7 0 0 1 0-14z" fill="%237C3AED"/></svg>';

const LOGO_DEV_BASE_URL = 'https://img.logo.dev';

const extractDomain = (value?: string): string | null => {
  if (!value) return null;

  const normalized = value.includes('://') ? value : `https://${value}`;
  try {
    return new URL(normalized).hostname;
  } catch (error) {
    console.warn('Unable to parse domain for logo generation', error);
    return null;
  }
};

export const getDefaultLogoUrl = (urlOrDomain?: string): string => {
  const token = import.meta.env.VITE_LOGO_DEV_PUBLIC_KEY;
  const domain = extractDomain(urlOrDomain);

  if (!token || !domain) {
    return FALLBACK_LOGO_DATA_URL;
  }

  return `${LOGO_DEV_BASE_URL}/${domain}?token=${token}`;
};

export const FALLBACK_LOGO_URL = FALLBACK_LOGO_DATA_URL;
