import Icon from './Icon.jsx';
import IconButton from './IconButton.jsx';
import { repsLabel } from '../lib/warmup.js';

const fmtKg = (v) => v.toLocaleString();

// List of warm-up sets (amber, dashed). Rows aren't edited one by one: rep
// ranges are fixed guidance from the warm-up scheme, and weights follow the goal.
// `onEdit`, when given, shows a button to change the count or goal;
// `onRemove` one to drop the warm-ups. `compact` tightens it for the
// past-session cards in the info sheet.
function WarmupLog({ sets, goalWeight, onEdit, onRemove, compact }) {
  if (!sets.length) return null;
  return (
    <div className={'warmup-log' + (compact ? ' is-compact' : '')} aria-label="Warm-up sets">
      <div className="warmup-head">
        <Icon name="flame" size={14} />
        <span className="grow">Warm-up</span>
        {goalWeight != null && (
          <span className="warmup-goal">Goal {fmtKg(goalWeight)} kg</span>
        )}
        {onEdit && (
          <IconButton
            name="pencil"
            size={14}
            label="Edit warm-up sets"
            onClick={onEdit}
            style={{ width: 28, height: 28, color: 'var(--warm-deep)' }}
          />
        )}
        {onRemove && (
          <IconButton
            name="x"
            size={15}
            label="Remove warm-up sets"
            onClick={onRemove}
            style={{ width: 28, height: 28, color: 'var(--warm-deep)' }}
          />
        )}
      </div>
      {sets.map((s) => (
        <div key={s.set_number} className="warmup-row">
          <span className="warmup-no">W{s.set_number}</span>
          <span>
            <span className="warmup-val">{repsLabel(s)}</span>{' '}
            <span className="set-unit">reps</span>
          </span>
          <span>
            {s.weight != null ? (
              <>
                <span className="warmup-val">{fmtKg(s.weight)}</span>{' '}
                <span className="set-unit">kg</span>
              </>
            ) : (
              <span className="set-unit">—</span>
            )}
          </span>
          <span className="warmup-pct">{s.percent}%</span>
        </div>
      ))}
    </div>
  );
}

export default WarmupLog;
