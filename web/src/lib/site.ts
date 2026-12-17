/** Name shown in the browser tab and used as the base of every page title. */
export const SITE_NAME = 'Lucas Gomes';

/** Production origin; `PUBLIC_SITE_URL` overrides it (see .env.example). */
export const DEFAULT_SITE_URL = 'https://lucasgomes.dev.br';

/**
 * Builds a page title: the site name alone, or "Section · Lucas Gomes".
 */
export function pageTitle(section?: string): string {
  const trimmed = section?.trim();
  return trimmed ? `${trimmed} · ${SITE_NAME}` : SITE_NAME;
}
