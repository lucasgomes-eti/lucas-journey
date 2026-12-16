import { describe, expect, it } from 'vitest';

import { pageTitle, SITE_NAME } from '../../src/lib/site';

describe('pageTitle', () => {
  it('returns the site name when there is no section', () => {
    expect(pageTitle()).toBe(SITE_NAME);
  });

  it('prefixes the section name', () => {
    expect(pageTitle('Projects')).toBe(`Projects · ${SITE_NAME}`);
  });

  it('ignores a blank section', () => {
    expect(pageTitle('   ')).toBe(SITE_NAME);
  });
});
