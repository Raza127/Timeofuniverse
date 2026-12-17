export interface SeoMetadata {
  title: string;
  description: string;
  hash?: string;
}

export const DEFAULT_SEO: SeoMetadata = {
  title: 'Time of Universe – World Clock, EST/PST Converter & Sky Map',
  description:
    'Track live US and global timezones (EST, CST, MST, PST), US DST and federal holiday countdowns, interactive solar eclipse maps, and cosmic calculators.',
};

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function applySeoMetadata(meta: SeoMetadata) {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  document.title = meta.title;

  const baseUrl = window.location.origin + window.location.pathname;
  const canonicalUrl = meta.hash ? `${baseUrl}#${meta.hash}` : baseUrl;

  upsertCanonical(canonicalUrl);
  upsertMeta('name', 'description', meta.description);
  upsertMeta('property', 'og:title', meta.title);
  upsertMeta('property', 'og:description', meta.description);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('name', 'twitter:title', meta.title);
  upsertMeta('name', 'twitter:description', meta.description);
}
