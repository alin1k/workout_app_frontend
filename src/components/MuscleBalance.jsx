import { withMissingMuscles } from '../lib/progress.js';

function describe(m) {
  const parts = [`${m.sets} sets in the last 7 days`];
  if (m.easy_sets > 0) parts.push(`${m.easy_sets} of them easy`);
  if (m.usual != null) parts.push(`usually ${Math.round(m.usual)}`);
  return `${m.muscle_group}: ${parts.join(', ')}`;
}

// Sets per muscle group over the last 7 days, with a tick at the usual amount.
// Easy sets (more than 2 reps left) are drawn lighter: they count for less.
function MuscleBalance({ muscles }) {
  const rows = withMissingMuscles(muscles);
  const max = Math.max(1, ...rows.map((m) => Math.max(m.sets, m.usual ?? 0)));
  const pct = (n) => `${(n / max) * 100}%`;
  const hasEasy = rows.some((m) => m.easy_sets > 0);
  const hasUsual = rows.some((m) => m.usual != null);

  return (
    <div className="card mb-card">
      <ul className="mb-list">
        {rows.map((m) => (
          <li key={m.muscle_group} className="mb-row" aria-label={describe(m)}>
            <span className="mb-name">{m.muscle_group}</span>
            <span className="mb-track">
              <span className="mb-hard" style={{ width: pct(m.sets - m.easy_sets) }} />
              <span className="mb-easy" style={{ width: pct(m.easy_sets) }} />
              {m.usual > 0 && <span className="mb-usual" style={{ left: pct(m.usual) }} />}
            </span>
            <span className={'mb-val' + (m.low ? ' is-low' : '')}>{m.sets}</span>
          </li>
        ))}
      </ul>
      <div className="mb-legend">
        <span><i className="mb-key mb-hard" /> Sets</span>
        {hasEasy && <span><i className="mb-key mb-easy" /> Easy sets (RIR 2+)</span>}
        {hasUsual ? (
          <span><i className="mb-key mb-key-usual" /> Usual week</span>
        ) : (
          <span>Your usual week shows up after about 3 weeks of training.</span>
        )}
      </div>
    </div>
  );
}

export default MuscleBalance;
