import { useState } from 'react';
import Icon from '../components/Icon.jsx';
import Button from '../components/Button.jsx';
import Stepper from '../components/Stepper.jsx';
import MuscleBadge from '../components/MuscleBadge.jsx';
import ExerciseInsights from '../components/ExerciseInsights.jsx';
import WarmupLog from '../components/WarmupLog.jsx';
import { WARMUP_COUNTS, WARMUP_SCHEMES, computeWarmups, repsLabel } from '../lib/warmup.js';

// Three-step flow shown after an exercise is picked:
//   ask    → "Warm up first?" (No adds the exercise straight away)
//   count  → 1–4 warm-up sets
//   weight → working-set goal weight, live warm-up preview, past sessions
// `onConfirm(warmup | null)` adds the exercise; `onBack` returns to the catalog.
function WarmupSetup({ type, workoutId, onConfirm, onBack }) {
  const [step, setStep] = useState('ask'); // ask | count | weight
  const [count, setCount] = useState(null);
  const [goal, setGoal] = useState(null);
  // Once the user touches the weight, history must not overwrite it.
  const [goalTouched, setGoalTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const confirm = (warmup) => {
    if (submitting) return;
    setSubmitting(true);
    onConfirm(warmup);
  };

  // Prefill the goal with last session's heaviest set.
  const onFirstSession = (session) => {
    if (goalTouched || !session) return;
    const top = session.sets.reduce(
      (max, s) => (s.weight != null && s.weight > max ? s.weight : max),
      0
    );
    if (top > 0) setGoal((g) => (g == null ? top : g));
  };

  const valid = goal != null && goal > 0;
  const preview = count ? computeWarmups(count, valid ? goal : null) : [];

  const header = (
    <div className="row gap8" style={{ marginBottom: 2 }}>
      <span style={{ color: 'var(--accent)', flex: '0 0 auto', display: 'flex' }}>
        <Icon name="dumbbell" size={18} />
      </span>
      <span style={{ fontWeight: 800, fontSize: 15, flex: 1, minWidth: 0 }}>{type.name}</span>
      {type.muscle_group && <MuscleBadge muscle={type.muscle_group} outline />}
    </div>
  );

  if (step === 'ask') {
    return (
      <div className="col gap12 fade-in">
        <button className="warmup-back" onClick={onBack} disabled={submitting}>
          <Icon name="back" size={16} /> Choose another exercise
        </button>
        {header}
        <div className="h-md" style={{ fontFamily: 'var(--font-display)', fontSize: 19, margin: '4px 0 2px' }}>
          Add warm-up sets?
        </div>
        <button className="warmup-choice" onClick={() => setStep('count')} disabled={submitting}>
          <span className="warmup-choice-ico"><Icon name="flame" size={20} /></span>
          <span className="grow">
            <span className="warmup-choice-title" style={{ display: 'block' }}>Yes, warm up first</span>
            <span className="warmup-choice-sub" style={{ display: 'block' }}>
              Ramp up to your working weight
            </span>
          </span>
          <span style={{ color: 'var(--text-muted)' }}><Icon name="chevronRight" size={18} /></span>
        </button>
        <button className="warmup-choice" onClick={() => confirm(null)} disabled={submitting}>
          <span className="warmup-choice-ico is-plain"><Icon name="plus" size={20} /></span>
          <span className="grow">
            <span className="warmup-choice-title" style={{ display: 'block' }}>No, just add it</span>
            <span className="warmup-choice-sub" style={{ display: 'block' }}>
              Go straight to working sets
            </span>
          </span>
        </button>
      </div>
    );
  }

  if (step === 'count') {
    return (
      <div className="col gap12 fade-in">
        <button className="warmup-back" onClick={() => setStep('ask')}>
          <Icon name="back" size={16} /> Back
        </button>
        {header}
        <div className="h-md" style={{ fontFamily: 'var(--font-display)', fontSize: 19, margin: '4px 0 2px' }}>
          How many warm-up sets?
        </div>
        {WARMUP_COUNTS.map((n) => (
          <button
            key={n}
            className="warmup-choice"
            onClick={() => {
              setCount(n);
              setStep('weight');
            }}
          >
            <span className="warmup-count">{n}</span>
            <span className="grow">
              <span className="warmup-choice-title" style={{ display: 'block' }}>
                {n} warm-up set{n !== 1 ? 's' : ''}
              </span>
              <span className="warmup-steps">
                {WARMUP_SCHEMES[n].map((s, i) => (
                  <span key={i} className="warmup-step-chip">
                    {s.percent}% × {repsLabel(s)}
                  </span>
                ))}
              </span>
            </span>
            <span style={{ color: 'var(--text-muted)' }}><Icon name="chevronRight" size={18} /></span>
          </button>
        ))}
      </div>
    );
  }

  // step === 'weight'
  return (
    <div className="col gap12 fade-in">
      <button className="warmup-back" onClick={() => setStep('count')} disabled={submitting}>
        <Icon name="back" size={16} /> Back
      </button>
      {header}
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
          Warm-up weights are worked out from this and rounded to 2.5 kg.
        </span>
      </div>

      <WarmupLog sets={preview} goalWeight={valid ? goal : null} />

      <Button
        variant="primary"
        className="btn-block"
        disabled={!valid || submitting}
        onClick={() => confirm({ count, goalWeight: goal })}
      >
        <Icon name="check" size={18} /> Add with {count} warm-up set{count !== 1 ? 's' : ''}
      </Button>

      <div className="warmup-divider" style={{ marginTop: 6 }}>Your history</div>
      <ExerciseInsights
        type={type}
        currentWorkoutId={workoutId}
        onFirstSession={onFirstSession}
      />
    </div>
  );
}

export default WarmupSetup;
