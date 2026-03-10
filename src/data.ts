import type { SubjectOption } from './types';

export const SUBJECTS: SubjectOption[] = [
  { value: 'fantasy', label: 'Fantasy', description: 'Epic worlds, magic systems, cult favorites.' },
  { value: 'science_fiction', label: 'Science Fiction', description: 'Future tech, space operas, speculative ideas.' },
  { value: 'mystery', label: 'Mystery', description: 'Whodunits, noir, and procedural standouts.' },
  { value: 'history', label: 'History', description: 'Narrative history and widely read nonfiction.' },
  { value: 'romance', label: 'Romance', description: 'Popular relationship-driven reads and classics.' },
  { value: 'horror', label: 'Horror', description: 'Dark fiction, gothic staples, and modern scares.' },
  { value: 'biography', label: 'Biography', description: 'Lives, memoirs, and major public figures.' },
  { value: 'psychology', label: 'Psychology', description: 'Behavior, cognition, and reader-favorite primers.' },
];
