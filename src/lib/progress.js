import { fmtRir } from './format.js';
import { MUSCLE_GROUPS } from './constants.js';

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export const LIFT_STATUS = {
  improving: 'Improving',
  holding: 'Holding',
  stalled: 'Stalled',
  new: 'Too early',
};

// "80 kg × 8 · RIR 1", or "12 reps" for a bodyweight set.
export function fmtSet({ reps, weight, rir }) {
  const work = weight ? `${weight.toLocaleString()} kg × ${reps}` : plural(reps, 'rep');
  return rir == null ? work : `${work} · ${fmtRir(rir)}`;
}

// What to try next on a stalled lift, going by how hard its sets were.
const STALLED_ADVICE = {
  easy: 'You usually have 2 or more reps left. Try adding a little weight.',
  maxed: 'Most sets go to failure. Try stopping a rep or two earlier to recover better.',
  solid: 'Your effort looks right. Aim for one more rep before adding weight.',
  unknown: 'Log RIR on your sets to see if you’re holding back or pushing too hard.',
};

// Title + advice for one item of the overview's `attention` list.
export function describeAttention(item) {
  if (item.kind === 'inactive') {
    return {
      icon: 'calendar',
      title: `${plural(item.days, 'day')} since your last workout`,
      text: 'An easy session is enough to get going again.',
    };
  }
  if (item.kind === 'low_muscle') {
    return {
      icon: 'layers',
      title: `${capitalize(item.muscle_group)}: less than usual this week`,
      text: `${plural(item.sets, 'set')} in the last 7 days. You usually do about ${Math.round(item.usual)}.`,
    };
  }
  return {
    icon: 'alert',
    title: `${item.exercise_type.name}: no progress in ${plural(item.sessions, 'session')}`,
    text: STALLED_ADVICE[item.effort],
  };
}

export function describeWin({ kind, set, previous }) {
  if (kind === 'weight') {
    return { value: fmtSet(set), text: `Heaviest yet, up from ${previous.toLocaleString()} kg` };
  }
  if (kind === 'reps') {
    const where = set.weight ? ' at this weight' : '';
    return { value: fmtSet(set), text: `Most reps${where}, up from ${previous}` };
  }
  return { value: fmtSet(set), text: `Same set, but easier: it was ${fmtRir(previous)}` };
}

// The trained groups, plus the standard ones the user hasn't touched at all:
// those are exactly the ones worth noticing.
export function withMissingMuscles(muscles) {
  const seen = new Set(muscles.map((m) => m.muscle_group));
  const missing = MUSCLE_GROUPS.filter((g) => !seen.has(g)).map((g) => ({
    muscle_group: g,
    sets: 0,
    easy_sets: 0,
    usual: null,
    low: false,
  }));
  return [...muscles, ...missing];
}
