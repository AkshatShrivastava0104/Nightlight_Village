export const Colors = {
  bg: '#15173F',
  tileGlow: '#FFD98E',
  coral: '#FF8FA3',
  mint: '#8FE3C6',
  lavender: '#B79CED',
  indigo: '#3B3A8F',
  text: '#F6EEDC',
  
  // Secondary & Accents
  cardBg: 'rgba(29, 32, 79, 0.85)',
  cardBorder: 'rgba(183, 156, 237, 0.25)',
  tileBgUnlit: '#1F224D',
  tileBorder: '#2E326B',
  activeGlow: 'rgba(255, 217, 142, 0.45)',
  hintHighlight: '#FFD98E',
  textMuted: 'rgba(246, 238, 220, 0.7)',
  starGold: '#FFD98E',
  buttonBg: '#2D2E70',
  buttonBgActive: '#3B3A8F',
  overlayBg: 'rgba(12, 13, 36, 0.88)',
} as const;

export type ColorKey = keyof typeof Colors;
