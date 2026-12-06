import { RIR_OPTIONS } from '../lib/constants.js';

// Optional reps-in-reserve choice for a set: four small chips, none selected
// by default. Tapping the selected chip clears it again.
function RirPicker({ value, onChange }) {
  return (
    <div className="rir-picker" role="group" aria-label="Reps in reserve (optional)">
      <span className="rir-picker-label">RIR</span>
      {RIR_OPTIONS.map((o) => {
        const on = value === o.value;
        return (
          <button
            key={o.value}
            type="button"
            className={'rir-chip' + (on ? ' is-on' : '')}
            aria-pressed={on}
            onClick={() => onChange(on ? null : o.value)}
          >
            {o.label}
          </button>
        );
      })}
      <span className="rir-picker-hint">optional</span>
    </div>
  );
}

export default RirPicker;
