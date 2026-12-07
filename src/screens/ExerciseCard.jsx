/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from 'react';
import Icon from '../components/Icon.jsx';
import Button from '../components/Button.jsx';
import IconButton from '../components/IconButton.jsx';
import MuscleBadge from '../components/MuscleBadge.jsx';
import RirPicker from '../components/RirPicker.jsx';
import Stepper from '../components/Stepper.jsx';
import WarmupLog from '../components/WarmupLog.jsx';
import { fmtRir } from '../lib/format.js';

function ExerciseCard({
  exercise,
  type,
  index,
  total,
  active,
  onActivate,
  onAddSet,
  onRemoveSet,
  onUpdateSet,
  onMove,
  onRemove,
  onInfo,
  onRemoveWarmup,
  onEditWarmup,
}) {
  const sets = exercise.sets;
  const last = sets[sets.length - 1];

  const [reps, setReps] = useState(last ? last.reps : 8);
  const warmup = exercise.warmup;
  const warmupSets = warmup?.sets || [];
  // With no sets yet, start the composer at the warm-up's working-set goal.
  const [weight, setWeight] = useState(last ? last.weight : (warmup?.goal_weight ?? null));
  // RIR is per-set effort, so the composer starts empty and clears after each add.
  const [rir, setRir] = useState(null);
  const [editId, setEditId] = useState(null);
  const [eReps, setEReps] = useState(0);
  const [eWeight, setEWeight] = useState(null);
  const [eRir, setERir] = useState(null);
  const [editErrors, setEditErrors] = useState({});

  // Until a set is logged, follow the warm-up goal when it's edited.
  useEffect(() => {
    if (!last && warmup?.goal_weight != null) setWeight(warmup.goal_weight);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [warmup?.goal_weight]);

  // keep composer prefilled with the latest set's values
  useEffect(() => {
    if (last) {
      setReps(last.reps);
      setWeight(last.weight);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sets.length]);

  const repeat = () => {
    if (last) onAddSet({ reps: last.reps, weight: last.weight, rir: last.rir ?? null });
  };
  const add = () => {
    if (reps && reps >= 1) {
      onAddSet({ reps, weight, rir });
      setRir(null);
    }
  };

  const startEdit = (s) => {
    setEditId(s.id);
    setEReps(s.reps);
    setEWeight(s.weight);
    setERir(s.rir ?? null);
    setEditErrors({});
  };
  const cancelEdit = () => {
    setEditId(null);
    setEditErrors({});
  };
  const saveEdit = async () => {
    if (eReps < 1) {
      setEditErrors({ reps: 'Reps must be at least 1.' });
      return;
    }
    setEditErrors({});
    const result = await onUpdateSet(editId, { reps: eReps, weight: eWeight, rir: eRir });
    if (result?.error?.field) {
      // Keep the edit row open and surface the field error inline.
      setEditErrors({ [result.error.field]: result.error.message });
      return;
    }
    // Success, noop, or non-field error (the context has already toasted).
    setEditId(null);
    setEditErrors({});
  };

  return (
    <div
      className="card fade-in"
      style={{ overflow: 'hidden', borderColor: active ? 'var(--accent)' : 'var(--border)' }}
    >
      {/* header */}
      <div className="row" style={{ padding: '13px 14px', gap: 11, alignItems: 'flex-start' }}>
        <span
          style={{
            width: 30,
            height: 30,
            borderRadius: 9,
            background: 'var(--accent-soft)',
            color: 'var(--primary-deep)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            fontSize: 14,
            flex: '0 0 auto',
          }}
        >
          {index + 1}
        </span>
        <div className="grow" style={{ minWidth: 0 }}>
          <span
            className="h-md"
            style={{ fontFamily: 'var(--font-display)', fontSize: 17, display: 'block', lineHeight: 1.16 }}
          >
            {type ? type.name : 'Unknown'}
          </span>
          <div className="row gap8" style={{ marginTop: 3 }}>
            <span
              className="muted"
              style={{ fontSize: 12.5, fontWeight: 600, whiteSpace: 'nowrap', flex: '0 0 auto' }}
            >
              {sets.length === 0
                ? 'No sets yet'
                : sets.length + ' set' + (sets.length !== 1 ? 's' : '')}
            </span>
            {type && type.muscle_group && <MuscleBadge muscle={type.muscle_group} outline />}
          </div>
        </div>
        <div className="row" style={{ gap: 0, flex: '0 0 auto' }}>
          {type && (
            <IconButton
              name="info"
              size={17}
              label="Exercise info"
              onClick={onInfo}
              style={{ width: 34, height: 34 }}
            />
          )}
          <IconButton
            name="chevronUp"
            size={17}
            label="Move up"
            disabled={index === 0}
            onClick={() => onMove(-1)}
            style={{ width: 34, height: 34 }}
          />
          <IconButton
            name="chevronDown"
            size={17}
            label="Move down"
            disabled={index === total - 1}
            onClick={() => onMove(1)}
            style={{ width: 34, height: 34 }}
          />
          <IconButton
            name="x"
            size={17}
            label="Remove exercise"
            onClick={onRemove}
            style={{ width: 34, height: 34 }}
          />
        </div>
      </div>

      {/* warm-up sets (edited as a whole: count + goal) */}
      {warmupSets.length > 0 && (
        <div style={{ padding: '2px 14px 10px' }}>
          <WarmupLog
            sets={warmupSets}
            goalWeight={warmup.goal_weight}
            // Hidden until the exercise is saved (its warm-ups are still being created).
            onEdit={exercise.id > 0 ? onEditWarmup : undefined}
            onRemove={exercise.id > 0 ? onRemoveWarmup : undefined}
          />
        </div>
      )}

      {/* no warm-up yet: small way to add one (once the exercise is saved) */}
      {warmupSets.length === 0 && exercise.id > 0 && (
        <div style={{ padding: '0 14px 10px' }}>
          <button className="warmup-add" onClick={onEditWarmup}>
            <Icon name="flame" size={14} /> Add warm-up
          </button>
        </div>
      )}

      {/* sets */}
      {sets.length > 0 && (
        <div style={{ padding: '2px 14px 10px' }}>
          {warmupSets.length > 0 && (
            <div className="warmup-divider" style={{ marginTop: 0 }}>Working sets</div>
          )}
          <div className="set-log">
            <div className="set-log-row set-log-head">
              <span>Set</span>
              <span>Reps</span>
              <span>Weight</span>
              <span></span>
            </div>
            {sets.map((s, i) =>
              editId === s.id ? (
                <div
                  key={s.id}
                  style={{ padding: '10px 11px', display: 'flex', flexDirection: 'column', gap: 10 }}
                >
                  <div className="row gap8" style={{ alignItems: 'flex-start' }}>
                    <div className="num-field">
                      <span className="label" style={{ fontSize: 10 }}>Reps</span>
                      <Stepper value={eReps} onChange={setEReps} min={1} />
                      {editErrors.reps && (
                        <div className="err" style={{ fontSize: 11, marginTop: 4 }}>
                          <Icon name="alert" size={12} /> {editErrors.reps}
                        </div>
                      )}
                    </div>
                    <div className="num-field">
                      <span className="label" style={{ fontSize: 10 }}>Weight</span>
                      <Stepper
                        value={eWeight}
                        onChange={setEWeight}
                        step={2.5}
                        decimals
                        allowEmpty
                        placeholder="BW"
                      />
                      {editErrors.weight && (
                        <div className="err" style={{ fontSize: 11, marginTop: 4 }}>
                          <Icon name="alert" size={12} /> {editErrors.weight}
                        </div>
                      )}
                    </div>
                  </div>
                  <RirPicker value={eRir} onChange={setERir} />
                  {editErrors.rir && (
                    <div className="err" style={{ fontSize: 11 }}>
                      <Icon name="alert" size={12} /> {editErrors.rir}
                    </div>
                  )}
                  <div className="row gap8">
                    <Button variant="soft" className="btn-block" onClick={cancelEdit}>
                      <Icon name="x" size={17} /> Cancel
                    </Button>
                    <Button variant="primary" className="btn-block" onClick={saveEdit}>
                      <Icon name="check" size={17} /> Save
                    </Button>
                  </div>
                </div>
              ) : (
                <div key={s.id} className="set-log-row">
                  <span className="set-no">{i + 1}</span>
                  <button className="set-cell" onClick={() => startEdit(s)}>
                    <span className="set-val tnum">{s.reps}</span>
                  </button>
                  <button className="set-cell" onClick={() => startEdit(s)}>
                    {s.weight != null ? (
                      <>
                        <span className="set-val tnum">{s.weight}</span>{' '}
                        <span className="set-unit">kg</span>
                      </>
                    ) : (
                      <span className="set-unit">Bodyweight</span>
                    )}
                    {s.rir != null && <span className="set-rir">· {fmtRir(s.rir)}</span>}
                  </button>
                  <IconButton
                    name="trash"
                    size={16}
                    label="Remove set"
                    onClick={() => onRemoveSet(s.id)}
                    style={{ width: 32, height: 32, color: 'var(--text-muted)' }}
                  />
                </div>
              )
            )}
          </div>
        </div>
      )}

      {/* composer */}
      {active ? (
        <div
          style={{
            padding: '12px 14px 14px',
            background: 'var(--surface-alt)',
            borderTop: '1px solid var(--border)',
          }}
        >
          {last && (
            <Button
              variant="primary"
              className="btn-block"
              onClick={repeat}
              style={{ marginBottom: 12 }}
            >
              <Icon name="repeat" size={18} /> Repeat last set · {last.reps}
              {last.weight != null ? ' × ' + last.weight + ' kg' : ' reps'}
              {last.rir != null ? ' · ' + fmtRir(last.rir) : ''}
            </Button>
          )}
          <div className="row gap10" style={{ alignItems: 'flex-end', marginBottom: 10 }}>
            <div className="num-field">
              <span className="label" style={{ fontSize: 10.5 }}>Reps</span>
              <Stepper value={reps} onChange={setReps} min={1} />
            </div>
            <div className="num-field">
              <span className="label" style={{ fontSize: 10.5 }}>Weight (kg)</span>
              <Stepper
                value={weight}
                onChange={setWeight}
                step={2.5}
                decimals
                allowEmpty
                placeholder="BW"
              />
            </div>
          </div>
          <div style={{ marginBottom: 12 }}>
            <RirPicker value={rir} onChange={setRir} />
          </div>
          <Button variant={last ? 'soft' : 'primary'} className="btn-block" onClick={add}>
            <Icon name="plus" size={18} /> {last ? 'Add another set' : 'Add set'}
          </Button>
        </div>
      ) : (
        <button
          className="row gap8"
          onClick={onActivate}
          style={{
            width: '100%',
            border: 'none',
            borderTop: '1px solid var(--border)',
            background: 'transparent',
            padding: '12px 14px',
            cursor: 'pointer',
            color: 'var(--primary-deep)',
            fontFamily: 'var(--font-body)',
            fontWeight: 700,
            fontSize: 14.5,
            justifyContent: 'center',
            whiteSpace: 'nowrap',
          }}
        >
          <Icon name="plus" size={17} /> Log a set
        </button>
      )}
    </div>
  );
}

export default ExerciseCard;
