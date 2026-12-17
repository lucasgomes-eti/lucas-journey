import { expect, type Page, test } from '@playwright/test';

import { prefersReducedMotion, runningAnimations, scrollToSection } from './helpers';

const rocket = (page: Page) => page.locator('[data-rocket]');
const pill = (page: Page, label: string) =>
  page
    .getByRole('navigation', { name: 'Sections' })
    .getByRole('link', { name: label, exact: true });

/** The stage each section shows once the visitor has scrolled to it. */
const stageAt = [
  ['liftoff', 'cruise'],
  ['projects', 'separated'],
  ['skills', 'separated'],
  ['experience', 'separated'],
  ['arrival', 'landed'],
] as const;

test.describe('rocket flight', () => {
  test('lifts off the pad on load, or starts in flight with reduced motion', async ({ page }) => {
    await page.goto('/');
    if (await prefersReducedMotion(page)) {
      await expect(rocket(page)).toHaveAttribute('data-stage', 'cruise');
      return;
    }
    // Record every stage the rocket shows, so a skipped step can't hide behind a retry.
    await page.evaluate(() => {
      const el = document.querySelector<HTMLElement>('[data-rocket]');
      const seen = [el?.dataset.stage];
      (window as unknown as { stagesSeen: unknown[] }).stagesSeen = seen;
      if (el)
        new MutationObserver(() => seen.push(el.dataset.stage)).observe(el, {
          attributeFilter: ['data-stage'],
        });
    });
    await expect(rocket(page)).toHaveAttribute('data-stage', 'cruise', { timeout: 10_000 });
    const seen = await page.evaluate(
      () => (window as unknown as { stagesSeen: unknown[] }).stagesSeen,
    );
    expect(seen).toEqual(['pad', 'cruise']);
  });

  test('separates and lands scrolling down, and reverses scrolling back up', async ({ page }) => {
    await page.goto('/');
    for (const [id, stage] of [...stageAt, ...[...stageAt].reverse()]) {
      await scrollToSection(page, id);
      await expect(rocket(page), `at ${id}`).toHaveAttribute('data-stage', stage);
    }
  });

  test('a shared link opens with the rocket already landed', async ({ page }) => {
    await page.goto('/#arrival');
    await expect(rocket(page)).toHaveAttribute('data-stage', 'landed');
    await expect(page.locator('[data-surface]')).toBeInViewport();
  });

  test('a page opened below LiftOff skips the lift-off from the pad', async ({ page }) => {
    await page.goto('/#projects');
    // The lift-off would take over 3 s; skipped, the rocket is off the pad at once.
    await expect
      .poll(
        () =>
          page.evaluate(
            () =>
              new DOMMatrix(
                getComputedStyle(document.querySelector('[data-rocket-lift]') as Element).transform,
              ).m42,
          ),
        { timeout: 1_000 },
      )
      .toBe(0);
  });

  test('a long jump hides the rocket until it shows the destination’s state', async ({ page }) => {
    await page.goto('/');
    test.skip(await prefersReducedMotion(page), 'reduced motion jumps without a fade');
    await expect(rocket(page)).toHaveAttribute('data-stage', 'cruise', { timeout: 10_000 });

    // Every stage change must happen while the flight layer is faded out.
    await page.evaluate(() => {
      const el = document.querySelector<HTMLElement>('[data-rocket]');
      const visibleChanges: unknown[] = [];
      (window as unknown as { visibleChanges: unknown[] }).visibleChanges = visibleChanges;
      if (el)
        new MutationObserver(() => {
          if (!('jumping' in document.documentElement.dataset))
            visibleChanges.push(el.dataset.stage);
        }).observe(el, { attributeFilter: ['data-stage'] });
    });

    await pill(page, 'Arrival').click();
    await expect(page.locator('html')).toHaveAttribute('data-jumping', '');
    await expect(page.locator('html')).not.toHaveAttribute('data-jumping', { timeout: 10_000 });
    await expect(rocket(page)).toHaveAttribute('data-stage', 'landed');
    const visible = await page.evaluate(
      () => (window as unknown as { visibleChanges: unknown[] }).visibleChanges,
    );
    expect(visible).toEqual([]);
  });

  test('a jump to the next section plays the flight as usual', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => {
      (window as unknown as { jumped: boolean }).jumped = false;
      new MutationObserver(() => {
        if ('jumping' in document.documentElement.dataset)
          (window as unknown as { jumped: boolean }).jumped = true;
      }).observe(document.documentElement, { attributeFilter: ['data-jumping'] });
    });
    await page.getByRole('link', { name: 'See my work' }).click();
    await expect(rocket(page)).toHaveAttribute('data-stage', 'separated', { timeout: 10_000 });
    expect(await page.evaluate(() => (window as unknown as { jumped: boolean }).jumped)).toBe(
      false,
    );
  });
});

test('with reduced motion nothing in the flight moves on its own', async ({ page }) => {
  await page.goto('/');
  test.skip(!(await prefersReducedMotion(page)), 'reduced motion only');
  for (const [id, stage] of stageAt) {
    await scrollToSection(page, id);
    // The pose changes at once; only after that must everything hold still.
    await expect(rocket(page)).toHaveAttribute('data-stage', stage);
    // GSAP writes inline styles, not Web Animations, so watch the rocket's style attributes
    // for half a second: a bob or a flicker would change them many times.
    const changes = await page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          let count = 0;
          const observer = new MutationObserver((records) => (count += records.length));
          const el = document.querySelector('[data-rocket]');
          if (el)
            observer.observe(el, { attributes: true, attributeFilter: ['style'], subtree: true });
          setTimeout(() => {
            observer.disconnect();
            resolve(count);
          }, 500);
        }),
    );
    expect(changes, `at ${id}`).toBe(0);
    expect(await runningAnimations(page), `at ${id}`).toBe(0);
  }
});

test.describe('backdrops', () => {
  test('each section shows its own backdrop', async ({ page }) => {
    await page.goto('/');
    const backdrops = ['projects', 'skills', 'experience'];
    for (const id of backdrops) {
      await scrollToSection(page, id);
      await expect(page.locator('body')).toHaveAttribute('data-scene', id);
      for (const other of backdrops) {
        await expect(page.locator(`[data-backdrop="${other}"]`)).toHaveCSS(
          'opacity',
          other === id ? '1' : '0',
        );
      }
    }
  });

  test('with reduced motion the ground is gone once the visitor leaves LiftOff', async ({
    page,
  }) => {
    await page.goto('/');
    test.skip(!(await prefersReducedMotion(page)), 'reduced motion only');
    await expect(page.locator('[data-pad]')).toBeVisible();
    await scrollToSection(page, 'projects');
    await expect(page.locator('[data-ground]')).toBeHidden();
    await scrollToSection(page, 'liftoff');
    await expect(page.locator('[data-pad]')).toBeVisible();
  });

  test('the rocket and backdrops are hidden from screen readers', async ({ page }) => {
    await page.goto('/');
    for (const selector of ['[data-rocket]', '[data-ground]', '[data-surface]', '.sky']) {
      await expect(page.locator(selector)).toHaveAttribute('aria-hidden', 'true');
    }
    await expect(page.getByRole('img')).toHaveCount(0);
  });
});

test.describe('phone layouts', () => {
  test('?layout=b puts the faded rocket behind full-width text on phones', async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, 'phone only');
    await page.goto('/?layout=b');
    await expect(page.locator('html')).toHaveAttribute('data-layout', 'b');
    await expect(rocket(page)).toHaveCSS('opacity', '0.22');
    const [col, viewport] = await page.evaluate(() => [
      document.querySelector('#liftoff .col')?.getBoundingClientRect().width ?? 0,
      window.innerWidth,
    ]);
    expect(col / viewport).toBeGreaterThan(0.9);
  });

  test('variant A is the default and keeps the rocket beside the text', async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, 'phone only');
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-layout', 'a');
    await expect(rocket(page)).toHaveCSS('opacity', '1');
    const box = await rocket(page).boundingBox();
    const col = await page.locator('#liftoff .col').boundingBox();
    expect(box && col && box.x >= col.x + col.width - 4).toBe(true);
  });
});
