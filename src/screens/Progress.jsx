import { useCallback, useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { useApp } from '../context/AppContext.jsx';
import { fmtRelative } from '../lib/format.js';
import { LIFT_STATUS, describeAttention, describeWin, fmtSet } from '../lib/progress.js';
import Icon from '../components/Icon.jsx';
import Button from '../components/Button.jsx';
import MuscleBalance from '../components/MuscleBalance.jsx';
import Sparkline from '../components/Sparkline.jsx';

const LIFTS_SHOWN = 6;

function Header() {
  return (
    <header className="appbar">
      <div className="grow row gap10">
        <span className="appbar-mark">
          <Icon name="activity" size={21} />
        </span>
        <div>
          <div className="display-lg" style={{ fontSize: 21, lineHeight: 1 }}>Progress</div>
          <div className="muted" style={{ fontSize: 12.5, fontWeight: 600, whiteSpace: 'nowrap' }}>
            What’s working, what isn’t
          </div>
        </div>
      </div>
    </header>
  );
}

function Section({ title, hint, children }) {
  return (
    <section className="pg-section">
      <div className="pg-section-head">
        <h2 className="label">{title}</h2>
        {hint && <span className="pg-section-hint">{hint}</span>}
      </div>
      {children}
    </section>
  );
}

function Attention({ items, lifts, onOpen }) {
  if (items.length === 0) {
    const judged = lifts.some((l) => l.status !== 'new');
    return (
      <div className="card pg-clear">
        <span className="pg-ico is-good"><Icon name="check" size={18} stroke={2.6} /></span>
        <div className="grow">
          <div className="pg-title">{judged ? 'Nothing needs fixing' : 'Good start'}</div>
          <div className="pg-text">
            {judged
              ? 'No stalled lifts and no muscle group left behind. Keep going.'
              : 'Log each exercise at least 3 times and its trend will show up here.'}
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="card pg-list">
      {items.map((item) => {
        const { icon, title, text } = describeAttention(item);
        const type = item.exercise_type;
        const content = (
          <>
            <span className="pg-ico is-warm"><Icon name={icon} size={18} /></span>
            <span className="grow">
              <span className="pg-title">{title}</span>
              <span className="pg-text">{text}</span>
            </span>
          </>
        );
        return type ? (
          <button key={`lift-${type.id}`} className="pg-row" onClick={() => onOpen(type)}>
            {content}
            <Icon name="chevronRight" size={18} className="acct-row-go" />
          </button>
        ) : (
          <div key={item.muscle_group ?? item.kind} className="pg-row">{content}</div>
        );
      })}
    </div>
  );
}

function Lifts({ lifts, onOpen }) {
  const [showAll, setShowAll] = useState(false);
  const shown = showAll ? lifts : lifts.slice(0, LIFTS_SHOWN);
  return (
    <div className="card pg-list">
      {shown.map((lift) => (
        <button
          key={lift.exercise_type.id}
          className="pg-row"
          onClick={() => onOpen(lift.exercise_type)}
        >
          <span className="grow">
            <span className="pg-title">{lift.exercise_type.name}</span>
            <span className="pg-text">{fmtSet(lift.top_set)}</span>
            {lift.progress_kind === 'rir' && (
              <span className="pg-text pg-good">Getting easier, more reps left</span>
            )}
          </span>
          <Sparkline values={lift.trend} />
          <span className={`pg-status is-${lift.status}`}>{LIFT_STATUS[lift.status]}</span>
        </button>
      ))}
      {lifts.length > LIFTS_SHOWN && (
        <button className="pg-more" onClick={() => setShowAll((v) => !v)} aria-expanded={showAll}>
          {showAll ? 'Show fewer' : `Show all ${lifts.length}`}
          <Icon name={showAll ? 'chevronUp' : 'chevronDown'} size={16} />
        </button>
      )}
    </div>
  );
}

function Wins({ wins, onOpen }) {
  return (
    <div className="card pg-list">
      {wins.map((win) => {
        const { value, text } = describeWin(win);
        return (
          <button
            key={win.exercise_type.id}
            className="pg-row"
            onClick={() => onOpen(win.exercise_type)}
          >
            <span className="pg-ico is-good"><Icon name="award" size={18} /></span>
            <span className="grow">
              <span className="pg-title pg-ellipsis">{win.exercise_type.name}</span>
              <span className="pg-win-val">{value}</span>
              <span className="pg-text">{text}</span>
            </span>
            <span className="pg-when">{fmtRelative(win.date)}</span>
          </button>
        );
      })}
    </div>
  );
}

function Progress() {
  const { openSheet } = useApp();
  const [status, setStatus] = useState('loading'); // loading | error | ready
  const [overview, setOverview] = useState(null);
  const [error, setError] = useState(null);

  const fetchOverview = useCallback(async () => {
    setStatus('loading');
    const { data, error: err } = await api.get('/dashboard/progress');
    if (err) {
      setError(err);
      setStatus('error');
      return;
    }
    setOverview(data);
    setStatus('ready');
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchOverview();
  }, [fetchOverview]);

  const openLift = (type) => openSheet({ kind: 'exerciseInfo', type });

  let body;
  if (status === 'loading') {
    body = (
      <div className="col gap14" aria-busy="true" aria-label="Loading progress">
        <div className="card skeleton" style={{ minHeight: 130 }} />
        <div className="card skeleton" style={{ minHeight: 300 }} />
        <div className="card skeleton" style={{ minHeight: 200 }} />
      </div>
    );
  } else if (status === 'error') {
    body = (
      <div className="empty fade-in" style={{ marginTop: 40 }}>
        <div className="empty-orb" style={{ width: 76, height: 76 }}>
          <Icon name="alert" size={32} stroke={1.7} />
        </div>
        <div>
          <div className="display-lg" style={{ marginBottom: 6 }}>Couldn’t load progress</div>
          <div className="muted" style={{ fontSize: 14.5, lineHeight: 1.55, maxWidth: 280 }}>
            {error?.message || 'Try again in a moment.'}
          </div>
        </div>
        <Button size="lg" onClick={fetchOverview} style={{ marginTop: 4 }}>
          <Icon name="repeat" size={18} /> Retry
        </Button>
      </div>
    );
  } else if (overview.days_since_last_workout == null) {
    body = (
      <div className="empty fade-in" style={{ marginTop: 40 }}>
        <div className="empty-orb">
          <Icon name="activity" size={40} stroke={1.6} />
        </div>
        <div>
          <div className="display-lg" style={{ marginBottom: 6 }}>No data yet</div>
          <div className="muted" style={{ fontSize: 15, lineHeight: 1.55, maxWidth: 280 }}>
            Log a few workouts and you’ll see which lifts are moving and which need work.
          </div>
        </div>
      </div>
    );
  } else {
    const { attention, lifts, muscles, wins } = overview;
    body = (
      <div className="col pg-stack fade-in">
        <Section title="Needs attention">
          <Attention items={attention} lifts={lifts} onOpen={openLift} />
        </Section>
        {lifts.length > 0 && (
          <Section title="Your lifts" hint="Last top set">
            <Lifts lifts={lifts} onOpen={openLift} />
          </Section>
        )}
        <Section title="Muscle balance" hint="Last 7 days">
          <MuscleBalance muscles={muscles} />
        </Section>
        {wins.length > 0 && (
          <Section title="Recent wins" hint="Last 30 days">
            <Wins wins={wins} onOpen={openLift} />
          </Section>
        )}
      </div>
    );
  }

  return (
    <>
      <Header />
      <div className="scroll">
        <div className="page page-dash">{body}</div>
      </div>
    </>
  );
}

export default Progress;
