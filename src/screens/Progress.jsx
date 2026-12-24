import { useState } from 'react';
import { api } from '../lib/api.js';
import { useApp } from '../context/AppContext.jsx';
import { useFetch } from '../lib/useFetch.js';
import { fmtRelative } from '../lib/format.js';
import { LIFT_STATUS, describeAttention, describeWin, fmtSet } from '../lib/progress.js';
import Icon from '../components/Icon.jsx';
import MuscleBalance from '../components/MuscleBalance.jsx';
import Sparkline from '../components/Sparkline.jsx';

const LIFTS_PAGE_SIZE = 6;
const liftsUrl = (offset) =>
  `/dashboard/progress/lifts?limit=${LIFTS_PAGE_SIZE}&offset=${offset}`;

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

// One block of the screen. Each loads on its own, so a slow or failed one doesn't
// hold up the rest: `query` (from useFetch) picks the skeleton, retry or content.
function Section({ title, hint, query, minHeight, children }) {
  let body;
  if (query.status === 'loading') {
    body = <div className="card skeleton" style={{ minHeight }} aria-busy="true" />;
  } else if (query.status === 'error') {
    body = (
      <div className="card pg-error">
        <span className="muted">Couldn’t load this part.</span>
        <button className="btn btn-soft" onClick={query.reload}>
          <Icon name="repeat" size={16} /> Retry
        </button>
      </div>
    );
  } else {
    body = <div className="fade-in">{children}</div>;
  }

  return (
    <section className="pg-section">
      <div className="pg-section-head">
        <h2 className="label">{title}</h2>
        {hint && <span className="pg-section-hint">{hint}</span>}
      </div>
      {body}
    </section>
  );
}

function Attention({ items, hasTrends, onOpen }) {
  if (items.length === 0) {
    return (
      <div className="card pg-clear">
        <span className="pg-ico is-good"><Icon name="check" size={18} stroke={2.6} /></span>
        <div className="grow">
          <div className="pg-title">{hasTrends ? 'Nothing needs fixing' : 'Good start'}</div>
          <div className="pg-text">
            {hasTrends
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

function Lifts({ firstPage, onOpen }) {
  const [lifts, setLifts] = useState(firstPage.data);
  const [hasNext, setHasNext] = useState(firstPage.pagination.has_next);
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreFailed, setMoreFailed] = useState(false);

  const loadMore = async () => {
    setLoadingMore(true);
    setMoreFailed(false);
    const { data, error } = await api.get(liftsUrl(lifts.length));
    setLoadingMore(false);
    if (error) {
      setMoreFailed(true);
      return;
    }
    setLifts((xs) => [...xs, ...data.data]);
    setHasNext(data.pagination.has_next);
  };

  let moreLabel = 'Show more';
  if (loadingMore) moreLabel = 'Loading…';
  else if (moreFailed) moreLabel = 'Couldn’t load more. Try again';

  return (
    <div className="card pg-list">
      {lifts.map((lift) => (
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
      {hasNext && (
        <button className="pg-more" onClick={loadMore} disabled={loadingMore}>
          {moreLabel}
          {!loadingMore && <Icon name={moreFailed ? 'repeat' : 'chevronDown'} size={16} />}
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
  const attention = useFetch('/dashboard/progress/attention');
  const lifts = useFetch(liftsUrl(0));
  const muscles = useFetch('/dashboard/progress/muscles');
  const wins = useFetch('/dashboard/progress/wins');

  const openLift = (type) => openSheet({ kind: 'exerciseInfo', type });
  const isEmpty =
    attention.status === 'ready' && attention.data.days_since_last_workout == null;

  let body;
  if (isEmpty) {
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
    // Lifts and wins disappear once we know there are none.
    const showLifts = lifts.status !== 'ready' || lifts.data.data.length > 0;
    const showWins = wins.status !== 'ready' || wins.data.wins.length > 0;
    body = (
      <div className="col pg-stack">
        <Section title="Needs attention" query={attention} minHeight={130}>
          <Attention
            items={attention.data?.items}
            hasTrends={attention.data?.has_trends}
            onOpen={openLift}
          />
        </Section>
        {showLifts && (
          <Section title="Your lifts" hint="Last top set" query={lifts} minHeight={430}>
            <Lifts firstPage={lifts.data} onOpen={openLift} />
          </Section>
        )}
        <Section title="Muscle balance" hint="Last 7 days" query={muscles} minHeight={250}>
          <MuscleBalance muscles={muscles.data?.muscles} />
        </Section>
        {showWins && (
          <Section title="Recent wins" hint="Last 30 days" query={wins} minHeight={300}>
            <Wins wins={wins.data?.wins} onOpen={openLift} />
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
