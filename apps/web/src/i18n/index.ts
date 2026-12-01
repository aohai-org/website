import { site, type Locale } from '../site.config';
import en, { type Dictionary } from './en';

/** Register a translated dictionary here once it exists. */
const dictionaries: Record<string, Dictionary> = { en };

export const defaultLocale = site.i18n.defaultLocale as Locale;

export function t(locale: string | undefined): Dictionary {
  return dictionaries[locale ?? defaultLocale] ?? dictionaries[defaultLocale];
}

/**
 * getStaticPaths helper for pages under src/pages/[...lang]/.
 * The default locale is served at the root (/about/), others under a prefix
 * (/ha/about/).
 */
export function localePaths() {
  return site.i18n.locales.map(({ code }) => ({
    params: { lang: code === defaultLocale ? undefined : code },
    props: { locale: code as Locale },
  }));
}

/** Build a link for the given locale. `path` must start with "/". */
export function href(locale: string, path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const prefix = locale === defaultLocale ? '' : `/${locale}`;
  return `${base}${prefix}${path}`;
}

/** Path of the current page with the locale prefix and base removed. */
export function stripLocale(pathname: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  let p = pathname.startsWith(base) ? pathname.slice(base.length) : pathname;
  for (const { code } of site.i18n.locales as readonly { code: string }[]) {
    if (code !== defaultLocale && (p === `/${code}` || p.startsWith(`/${code}/`))) {
      p = p.slice(code.length + 1) || '/';
    }
  }
  return p || '/';
}

export function formatNaira(amount: number, locale = 'en-NG'): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: site.donate.currency,
    maximumFractionDigits: 0,
  }).format(amount);
}
