import { useState } from 'react';
import Icon from '../components/Icon.jsx';
import Button from '../components/Button.jsx';
import Sheet from '../components/Sheet.jsx';
import Stepper from '../components/Stepper.jsx';
import MuscleBadge from '../components/MuscleBadge.jsx';
import ExerciseInsights from '../components/ExerciseInsights.jsx';
import WarmupLog from '../components/WarmupLog.jsx';
import { WARMUP_COUNTS, computeWarmups } from '../lib/warmup.js';

const heaviest = (sets) =>
  sets.reduce((max, s) => (s.weight != null && s.weight > max ? s.weight : max), 0);

// Change an exercise's warm-up after it was added (new count and/or working-set
// goal), or add one to an exercise that has none, with the same live preview
// as the setup flow. `onSave({ count, goalWeight })` rebuilds them on the server.
function WarmupEditSheet({ exercise, workoutId, onSave, onClose }) {
  const type = exercise.exercise_type;
  const adding = !exercise.warmup;
  const initialCount = exercise.warmup?.sets.length || 2;
  // Adding: start from the heaviest set already logged today, if any;
  // otherwise last session's top set fills it in once history loads.
  const initialGoal = adding
    ? heaviest(exercise.sets) || null
    : (exercise.warmup.goal_weight ?? null);

  const [count, setCount] = useState(
    WARMUP_COUNTS.includes(initialCount) ? initialCount : 2
  );
  const [goal, setGoal] = useState(initialGoal);
  const [goalTouched, setGoalTouched] = useState(false);
  const [saving, setSaving] = useState(false);

  const onFirstSession = (session) => {
    if (!adding || goalTouched || !session) return;
    const top = heaviest(session.sets);
    if (top > 0) setGoal((g) => (g == null ? top : g));
  };

  const valid = goal != null && goal > 0;
  const changed = adding || count !== initialCount || goal !== initialGoal;
  const preview = computeWarmups(count, valid ? goal : null);

  const save = () => {
    if (!valid || saving) return;
    setSaving(true);
    onSave({ count, goalWeight: goal });
  };

  return (
    <Sheet title={adding ? 'Add warm-up' : 'Edit warm-up'} subtitle={type?.name || 'Exercise'} onClose={onClose}>
      <div className="col gap12 fade-in">
        {type && (
          <div className="row gap8" style={{ marginBottom: 2 }}>
            <span style={{ color: 'var(--accent)', flex: '0 0 auto', display: 'flex' }}>
              <Icon name="dumbbell" size={18} />
            </span>
            <span style={{ fontWeight: 800, fontSize: 15, flex: 1, minWidth: 0 }}>{type.name}</span>
            {type.muscle_group && <MuscleBadge muscle={type.muscle_group} outline />}
          </div>
        )}

        <div className="num-field">
          <span className="label" style={{ fontSize: 10.5 }}>Warm-up sets</span>
          <div className="seg" role="radiogroup" aria-label="Number of warm-up sets">
            {WARMUP_COUNTS.map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={count === n}
                className={'seg-btn' + (count === n ? ' is-on' : '')}
                onClick={() => setCount(n)}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        <div className="num-field">
          <span className="label" style={{ fontSize: 10.5 }}>Working set goal (kg)</span>
          <Stepper
            value={goal}
            onChange={(v) => {
              setGoalTouched(true);
              setGoal(v);
            }}
            step={2.5}
            decimals
            allowEmpty
            placeholder="e.g. 100"
          />
          <span className="muted" style={{ fontSize: 12, fontWeight: 600 }}>
            Warm-up weights are worked out from this.
          </span>
        </div>

        <WarmupLog sets={preview} goalWeight={valid ? goal : null} />

        <Button
          variant="primary"
          className="btn-block"
          disabled={!valid || !changed || saving}
          onClick={save}
        >
          <Icon name="check" size={18} />{' '}
          {adding
            ? `Add ${count} warm-up set${count !== 1 ? 's' : ''}`
            : 'Save warm-up'}
        </Button>

        {type && (
          <>
            <div className="warmup-divider" style={{ marginTop: 6 }}>Your history</div>
            <ExerciseInsights
              type={type}
              currentWorkoutId={workoutId}
              onFirstSession={onFirstSession}
            />
          </>
        )}
      </div>
    </Sheet>
  );
}

export default WarmupEditSheet;
