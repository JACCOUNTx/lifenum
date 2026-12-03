import type { ColorKey } from './wuxing';

export interface Profile {
  birthDate: string;
  name: string;
}

export interface Entry {
  id: string;
  date: string;
  colors: ColorKey[];
  mood: number;
  note: string;
  createdAt: number;
  /** Compressed OOTD photo, stored locally only. */
  photo?: string;
  /** Wardrobe items used in the recorded outfit. */
  wardrobeIds?: string[];
  /** Short descriptor captured with the OOTD (occasion and weather). */
  context?: string;
}
