export const FORMALITY_LEVELS = ['banmal', 'haeyo', 'hapsyo'] as const;
export type Formality = (typeof FORMALITY_LEVELS)[number];

export const FORMALITY_LABEL_EN: Record<Formality, string> = {
  banmal: 'Casual',
  haeyo: 'Polite',
  hapsyo: 'Formal',
};

export const FORMALITY_DESCRIPTION_EN: Record<Formality, string> = {
  banmal: 'Between close friends and family',
  haeyo: 'Everyday polite speech',
  hapsyo: 'Formal and deferential',
};

export const DEFAULT_FORMALITY: Formality = 'haeyo';
