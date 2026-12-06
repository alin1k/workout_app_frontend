// Warm-up set schemes, keyed by how many warm-up sets the user picked: each
// step is a whole percent of the working-set goal plus a fixed rep range.
// The server builds the stored warm-ups (backend/app/services/warmup_service.py);
// this copy only drives the live preview, so keep the two in step.
export const WARMUP_SCHEMES = {
  1: [{ percent: 60, reps_min: 6, reps_max: 10 }],
  2: [
    { percent: 50, reps_min: 6, reps_max: 10 },
    { percent: 70, reps_min: 4, reps_max: 6 },
  ],
  3: [
    { percent: 45, reps_min: 6, reps_max: 10 },
    { percent: 65, reps_min: 4, reps_max: 6 },
    { percent: 85, reps_min: 3, reps_max: 4 },
  ],
  4: [
    { percent: 45, reps_min: 6, reps_max: 10 },
    { percent: 60, reps_min: 4, reps_max: 6 },
    { percent: 75, reps_min: 3, reps_max: 5 },
    { percent: 85, reps_min: 2, reps_max: 4 },
  ],
};

export const WARMUP_COUNTS = [1, 2, 3, 4];

// The exact weight to 2 decimals, as a reference: the user picks the closest
// load they have. Halves round up, same as the server.
const roundWeight = (w) => Math.floor(w * 100 + 0.5) / 100;

export const repsLabel = (s) =>
  s.reps_min === s.reps_max ? String(s.reps_min) : `${s.reps_min}-${s.reps_max}`;

// Warm-up sets in the same shape the API returns. `weight` is null when there
// is no goal yet: the rep ranges still apply, there's just no load.
export function computeWarmups(count, goalWeight) {
  const scheme = WARMUP_SCHEMES[count] || [];
  const hasGoal = goalWeight != null && goalWeight > 0;
  return scheme.map((step, i) => ({
    set_number: i + 1,
    ...step,
    weight: hasGoal ? roundWeight((goalWeight * step.percent) / 100) : null,
  }));
}
