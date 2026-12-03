import { COMEBACK_BOOST } from '@wemsic/shared';
import { keyframes } from '@mui/system';
import { useEffect, useRef, useState } from 'react';
import { useGameFx } from '../audio/useGameFx';

const BOOST_PERCENT = Math.round((COMEBACK_BOOST - 1) * 100);

/** One step of a round's points: the total after it, and the tag that explains it ("×2", "+50%"). */
export interface PointStep {
  total: number;
  tag: string | null;
}

/**
 * How a round's points built up: the plain points, then ×2 for the final
 * stretch, then the comeback boost. Worked back from the final total, so the
 * last step always matches the score exactly.
 */
export function pointSteps(final: number, multiplier: number, boosted: boolean): PointStep[] {
  const afterMultiplier = boosted ? Math.round(final / COMEBACK_BOOST) : final;
  const plain = multiplier > 1 ? Math.round(afterMultiplier / multiplier) : afterMultiplier;
  const steps: PointStep[] = [{ total: plain, tag: null }];
  if (multiplier > 1) steps.push({ total: afterMultiplier, tag: `×${multiplier}` });
  if (boosted) steps.push({ total: final, tag: `+${BOOST_PERCENT}%` });
  return steps;
}

/** The points pill pressed down like a button, then springing back. */
export const pointsPress = keyframes`
  0% { transform: translateY(0); }
  30% { transform: translateY(8px); box-shadow: 0 0 0 #0E9E79; }
  55% { transform: translateY(-3px); }
  100% { transform: none; }
`;

/** A tag ("×2") popping in after the press. */
export const tagPop = keyframes`
  from { transform: scale(0.4); opacity: 0; }
  to { transform: none; opacity: 1; }
`;

const FIRST_CLICK_MS = 900;
const BETWEEN_CLICKS_MS = 1500;
const COUNT_MS = 600;

/**
 * Plays a round's points step by step: the plain points first, then each
 * bonus clicks the pill down and counts the number up to the new total.
 * `step` is how many bonuses have landed (use it as the pill's key so the
 * press replays). Without bonuses, or with reduced motion, it shows the
 * final total and every tag straight away.
 */
export function useBoostedPoints(final: number, multiplier: number, boosted: boolean) {
  const steps = pointSteps(final, multiplier, boosted);
  const animate =
    steps.length > 1 &&
    !(typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const [step, setStep] = useState(animate ? 0 : steps.length - 1);
  const [value, setValue] = useState(animate ? steps[0]!.total : final);
  const key = `${final}:${multiplier}:${boosted}`;

  useEffect(() => {
    if (!animate) {
      setStep(steps.length - 1);
      setValue(final);
      return;
    }
    setStep(0);
    setValue(steps[0]!.total);
    const timers: number[] = [];
    let frame = 0;
    const countTo = (from: number, to: number) => {
      const start = performance.now();
      const tick = (now: number) => {
        const k = Math.min(1, (now - start) / COUNT_MS);
        setValue(Math.round(from + (to - from) * (1 - (1 - k) ** 3)));
        if (k < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };
    for (let i = 1; i < steps.length; i += 1) {
      timers.push(
        window.setTimeout(() => {
          setStep(i);
          countTo(steps[i - 1]!.total, steps[i]!.total);
        }, FIRST_CLICK_MS + (i - 1) * BETWEEN_CLICKS_MS),
      );
    }
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      cancelAnimationFrame(frame);
    };
    // steps comes from the key, so re-run only when the score itself changes.
  }, [key, animate]);

  return {
    value,
    step,
    /** Tags of the bonuses that have landed so far. */
    tags: steps.slice(1, step + 1).map((s) => s.tag!),
    /** True while the pill should play its press (a bonus just landed). */
    pressed: animate && step > 0,
  };
}

/**
 * The boost sound, once each time a bonus lands on the pill (×2, then the
 * comeback boost a note higher). Silent when the pill doesn't animate.
 */
export function useBoostSound(points: { step: number; pressed: boolean; tags: string[] }, enabled = true) {
  const fx = useGameFx();
  const fxRef = useRef(fx);
  fxRef.current = fx;
  // The comeback boost ("+50%") gets the higher note, whichever bonus came first.
  const landed = points.tags[points.tags.length - 1];
  useEffect(() => {
    if (!enabled || !points.pressed || points.step === 0) return;
    fxRef.current('boost', landed?.startsWith('+') ? 2 : 1);
    // Fire once per bonus landing, not on every count-up frame.
  }, [points.step, points.pressed, enabled]);
}
