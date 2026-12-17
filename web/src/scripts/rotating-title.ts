import { prefersReducedMotion } from './motion';

/**
 * Rotating hero title: swaps the word every `data-interval` ms with a short fade.
 * The current index is mirrored in data-index so tests can wait on it.
 * Reduced motion: the first word stays (data-rotating="off").
 */
const word = document.querySelector<HTMLElement>('[data-rotating-word]');

if (word) {
  const titles = JSON.parse(word.dataset.titles ?? '[]') as string[];
  const interval = Number(word.dataset.interval ?? 2600);

  if (prefersReducedMotion() || titles.length < 2) {
    word.dataset.rotating = 'off';
  } else {
    word.dataset.rotating = 'on';
    let index = 0;
    window.setInterval(() => {
      word.classList.add('out');
      window.setTimeout(() => {
        index = (index + 1) % titles.length;
        word.textContent = titles[index] ?? '';
        word.dataset.index = String(index);
        word.classList.remove('out');
      }, 250);
    }, interval);
  }
}
