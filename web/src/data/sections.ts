/**
 * The five sections, in page order. `id` is the anchor (#liftoff…), `label` the nav pill,
 * `title` the blackletter heading (LiftOff shows the hero instead).
 */
export const sections = [
  { id: 'liftoff', label: 'LiftOff', title: 'LiftOff' },
  { id: 'projects', label: 'Projects', title: 'Projects' },
  { id: 'skills', label: 'Skills', title: 'Skills' },
  { id: 'experience', label: 'Experience', title: 'Experience' },
  { id: 'arrival', label: 'Arrival', title: 'Arrival' },
] as const;

export type SectionId = (typeof sections)[number]['id'];
