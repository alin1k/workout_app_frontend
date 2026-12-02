import Icon from './Icon.jsx';
import IconButton from './IconButton.jsx';
import { repsLabel } from '../lib/warmup.js';

const fmtKg = (v) => v.toLocaleString();

// Read-only list of warm-up sets (amber, dashed). Rep ranges are fixed
// guidance from the warm-up scheme, so nothing here is editable.
// `onRemove`, when given, shows a button to drop the warm-ups. `compact`
// tightens it for the past-session cards in the info sheet.
function WarmupLog({ sets, goalWeight, onRemove, compact }) {
  if (!sets.length) return null;
  return (
    <div className={'warmup-log' + (compact ? ' is-compact' : '')} aria-label="Warm-up sets">
      <div className="warmup-head">
        <Icon name="flame" size={14} />
        <span className="grow">Warm-up</span>
        {goalWeight != null && (
          <span className="warmup-goal">Goal {fmtKg(goalWeight)} kg</span>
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
