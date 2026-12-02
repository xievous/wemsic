import { createContext, useContext } from 'react';

/** Final-stretch heat, 0 to 3 (see stretchHeat): 0 is the normal game. */
export type Heat = 0 | 1 | 2 | 3;

/**
 * The game's look per heat. The whole screen warms up one step per
 * final-stretch round: blue, then amber, orange, and red on the last round.
 * Cards stay white so text keeps its contrast; the colour lives in the page,
 * the dark stage and reveal cards, and the rings around the panels.
 */
export const HEAT_THEME = [
  {
    page: 'linear-gradient(180deg, #F3F8FF 0%, #E9F2FF 100%)',
    blobs: ['#3A6BFF', '#00BFD8', '#16C79A'],
    stage: 'linear-gradient(135deg, #0E1A3C 0%, #1A2A6B 55%, #2A3F9E 100%)',
    stageRing: null,
    panelRing: null,
    bar: null,
  },
  {
    page: 'linear-gradient(180deg, #FFF6EE 0%, #FFEBDC 100%)',
    blobs: ['#FFB020', '#FF7849', '#FFD27A'],
    stage: 'linear-gradient(135deg, #0E1A3C 0%, #1A2A6B 55%, #2A3F9E 100%)',
    stageRing: '0 0 0 3px #FFB020, inset 0 -80px 80px -40px rgba(255,120,73,0.45)',
    panelRing: '0 0 0 2px rgba(255,176,32,0.55)',
    bar: '#FFB020',
  },
  {
    page: 'linear-gradient(180deg, #FFEBE5 0%, #FFD8CE 100%)',
    blobs: ['#FF7849', '#F2415F', '#FFB020'],
    stage: 'linear-gradient(140deg, #2A0F3A 0%, #6B1640 55%, #B8323A 100%)',
    stageRing: '0 0 0 3px #FF7849',
    panelRing: '0 0 0 2px rgba(255,120,73,0.7)',
    bar: '#FF7849',
  },
  {
    page: 'linear-gradient(180deg, #FFD9D3 0%, #FFBDB4 100%)',
    blobs: ['#F2415F', '#D8283F', '#FF7849'],
    stage: 'linear-gradient(140deg, #3B0B16 0%, #8E1430 58%, #D8283F 100%)',
    stageRing: '0 0 0 3px #FF3B4E, 0 20px 60px -20px rgba(216,40,63,0.8)',
    panelRing: '0 0 0 3px #FF3B4E',
    bar: 'linear-gradient(90deg, #FF3B4E, #FF7849 60%, #FFD23F)',
  },
] as const;

/** The heat of the round on screen, for panels deep in the game views. */
export const HeatContext = createContext<Heat>(0);

export function useHeat(): Heat {
  return useContext(HeatContext);
}

/** A white panel's shadow, with the heat ring around it when there is one. */
export function panelShadow(heat: Heat, base: string): string {
  const ring = HEAT_THEME[heat].panelRing;
  if (!ring) return base;
  return base === 'none' ? ring : `${ring}, ${base}`;
}
