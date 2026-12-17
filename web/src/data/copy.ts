/**
 * Page copy. Taken from the prototype as a starting point; edit freely.
 * The rotating title shows `titlePrefix` followed by each of `titles` in turn.
 */
export const hero = {
  name: 'Lucas Gomes',
  titlePrefix: "I'm a",
  titles: ['Android Developer', 'Software Engineer', 'Mobile Engineer', 'Kotlin Developer'],
  intro: 'I build mobile apps and the tools around them, and ship them in the open.',
  primaryCta: { label: 'See my work', href: '#projects' },
  secondaryCta: { label: 'Get in touch', href: '#arrival' },
  scrollCue: 'Scroll to launch',
};

export const arrival = {
  lead: 'Landed. Have a project, a role or a question? Send me a message.',
};

/** Milliseconds each rotating title stays on screen. */
export const TITLE_INTERVAL_MS = 2600;
