// The slides of the yearly Wrapped story. Each one is a full-screen card with
// its own colour theme; elements animate in on a stagger set through the
// `--d` (delay) custom property, see styles/wrapped.css.
import { useEffect, useState } from 'react';
import {
  TIME_OF_DAY_EMOJI,
  TIME_OF_DAY_LINES,
  WEEKDAY_LINES,
  capitalize,
  fmtCompact,
  fmtDate,
  fmtHour,
  fmtNum,
  muscleEmoji,
  prefersReducedMotion,
} from '../lib/wrapped.js';

const d = (seconds, extra) => ({ '--d': `${seconds}s`, ...extra });

// Repeatable pseudo-random numbers in [0, 1): decorations look scattered but
// render the same every time.
function rnd(i, salt = 0) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function CountUp({ value, delay = 0, duration = 1400, digits = 0 }) {
  const [shown, setShown] = useState(() => (prefersReducedMotion() ? value : 0));

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    let frame;
    let start;
    const timer = setTimeout(() => {
      const tick = (now) => {
        start ??= now;
        const p = Math.min(1, (now - start) / duration);
        setShown(value * (1 - (1 - p) ** 4));
        if (p < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, delay * 1000);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [value, delay, duration]);

  return <span className="tnum">{fmtNum(shown, digits)}</span>;
}

function Slide({ theme, children, className = '' }) {
  return (
    <div className={`wr-slide wr-t-${theme} ${className}`}>
      <span className="wr-blob wr-blob-a" aria-hidden="true" />
      <span className="wr-blob wr-blob-b" aria-hidden="true" />
      <div className="wr-slide-inner">{children}</div>
    </div>
  );
}

function FloatingEmojis({ items }) {
  return (
    <div className="wr-floaters" aria-hidden="true">
      {items.map((emoji, i) => (
        <span
          key={i}
          className="wr-floater"
          style={{
            left: `${6 + rnd(i, 1) * 82}%`,
            top: `${4 + rnd(i, 2) * 80}%`,
            '--d': `${rnd(i, 3) * 2}s`,
            '--dur': `${5 + rnd(i, 4) * 4}s`,
            '--r': `${(rnd(i, 5) - 0.5) * 40}deg`,
            fontSize: `${22 + rnd(i, 6) * 18}px`,
          }}
        >
          {emoji}
        </span>
      ))}
    </div>
  );
}

const CONFETTI_COLORS = [
  'oklch(0.88 0.17 125)',
  'oklch(0.80 0.14 70)',
  'oklch(0.72 0.15 30)',
  'oklch(0.78 0.11 300)',
  'oklch(0.97 0.03 120)',
];

function Confetti({ pieces = 44, delay = 0 }) {
  return (
    <div className="wr-confetti" aria-hidden="true">
      {Array.from({ length: pieces }, (_, i) => (
        <span
          key={i}
          style={{
            left: `${rnd(i, 7) * 100}%`,
            background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
            '--d': `${delay + rnd(i, 8) * 1.2}s`,
            '--dur': `${2.4 + rnd(i, 9) * 2}s`,
            '--x': `${(rnd(i, 10) - 0.5) * 120}px`,
            '--r': `${rnd(i, 11) * 720}deg`,
            width: `${6 + rnd(i, 12) * 6}px`,
            height: `${10 + rnd(i, 13) * 8}px`,
          }}
        />
      ))}
    </div>
  );
}

function EmojiRain({ emoji, pieces = 16, delay = 0 }) {
  return (
    <div className="wr-rain" aria-hidden="true">
      {Array.from({ length: pieces }, (_, i) => (
        <span
          key={i}
          style={{
            left: `${rnd(i, 21) * 92}%`,
            '--d': `${delay + rnd(i, 22) * 2.4}s`,
            '--dur': `${2.6 + rnd(i, 23) * 2}s`,
            '--r': `${(rnd(i, 24) - 0.5) * 80}deg`,
            fontSize: `${20 + rnd(i, 25) * 16}px`,
          }}
        >
          {emoji}
        </span>
      ))}
    </div>
  );
}

// The comparison made visible: one emoji per whole item, then a clipped one
// for the leftover fraction. Past 18 it switches to a "× N" label.
function EmojiPile({ emoji, count, delay = 0 }) {
  const capped = count > 18;
  const whole = capped ? 18 : Math.floor(count);
  const fraction = capped ? 0 : count - whole;
  return (
    <div className="wr-pile" aria-hidden="true">
      {Array.from({ length: whole }, (_, i) => (
        <span key={i} className="wr-pile-item" style={d(delay + i * 0.09)}>
          {emoji}
        </span>
      ))}
      {fraction > 0.05 && (
        <span
          className="wr-pile-item wr-pile-part"
          style={d(delay + whole * 0.09, { '--f': fraction })}
        >
          <span>{emoji}</span>
        </span>
      )}
      {capped && (
        <span className="wr-pile-more" style={d(delay + whole * 0.09)}>
          × {fmtNum(count, 0)}
        </span>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------

export function IntroSlide({ data, username }) {
  return (
    <Slide theme="forest">
      <FloatingEmojis items={['🏋️', '💪', '🔥', '🥇', '🌿', '⚡', '🦍', '🏆']} />
      <div className="wr-kicker wr-in" style={d(0.1)}>Grove Wrapped</div>
      <div className="wr-year" aria-label={String(data.year)}>
        {String(data.year)
          .split('')
          .map((ch, i) => (
            <span key={i} className="wr-year-digit" style={d(0.25 + i * 0.12)}>
              {ch}
            </span>
          ))}
      </div>
      <div className="wr-h wr-in" style={d(0.95)}>Your year in lifts.</div>
      <p className="wr-p wr-in" style={d(1.25)}>
        {username ? `${capitalize(username)}, you` : 'You'} showed up{' '}
        <b>{fmtNum(data.totals.workouts)}</b> times this year. Let’s talk about it.
      </p>
      <div className="wr-hint" style={d(2.2)}>Tap to continue →</div>
    </Slide>
  );
}

export function TotalsSlide({ data }) {
  const { workouts, sets, reps } = data.totals;
  const meters = reps * 0.75;
  const distance = meters >= 1000 ? `${fmtNum(meters / 1000, 1)} km` : `${fmtNum(meters)} m`;
  return (
    <Slide theme="lime">
      <div className="wr-kicker wr-in" style={d(0)}>First, the basics</div>
      <div className="wr-stack">
        {[
          ['workouts', workouts, 0.2],
          ['sets', sets, 0.9],
          ['reps', reps, 1.6],
        ].map(([label, value, delay]) => (
          <div key={label} className="wr-stat wr-rise" style={d(delay)}>
            <span className="wr-stat-num">
              <CountUp value={value} delay={delay} />
            </span>
            <span className="wr-stat-label">{label}</span>
          </div>
        ))}
      </div>
      <p className="wr-p wr-in" style={d(2.7)}>
        If every rep were a step, you’d have walked about <b>{distance}</b>. Sort of.
      </p>
    </Slide>
  );
}

export function VolumeSlide({ data }) {
  const comparison = data.volume_comparison;
  const { next } = comparison;
  return (
    <Slide theme="night">
      <div className="wr-kicker wr-in" style={d(0)}>In total, you lifted</div>
      <div className="wr-huge wr-pop" style={d(0.15)}>
        <CountUp value={data.totals.volume_kg} delay={0.15} duration={2000} />
        <span className="wr-unit">kg</span>
      </div>
      <div className="wr-p wr-in" style={d(2.3)}>That’s the same as</div>
      <div className="wr-h wr-accent wr-slam" style={d(2.6)}>{comparison.phrase}</div>
      <EmojiPile emoji={comparison.item.emoji} count={comparison.count} delay={3} />
      <p className="wr-quip wr-in" style={d(4.1)}>“{comparison.item.quip}”</p>
      {next && (
        <div className="wr-next wr-in" style={d(5.4)}>
          <span className="wr-next-emoji">{next.emoji}</span>
          <span>
            Next up: <b>{next.name}</b>. Only {fmtNum(next.remaining_kg)} kg to go.
          </span>
        </div>
      )}
    </Slide>
  );
}

export function MonthsSlide({ data }) {
  const busiest = data.busiest_month;
  const max = Math.max(1, ...data.months.map((m) => m.workouts));
  return (
    <Slide theme="amber">
      <div className="wr-kicker wr-in" style={d(0)}>Your busiest month</div>
      <div className="wr-h wr-slam" style={d(0.2)}>
        {busiest.name} was <span className="wr-accent">your month.</span>
      </div>
      <div className="wr-bars">
        {data.months.map((m, i) => {
          const top = m.month === busiest.month;
          return (
            <div key={m.month} className={'wr-bar-col' + (top ? ' is-top' : '')}>
              <div className="wr-bar" style={d(0.5 + i * 0.06, { '--h': m.workouts / max })}>
                {top && <span className="wr-crown">👑</span>}
              </div>
              <span className="wr-bar-lbl">{m.name.charAt(0)}</span>
            </div>
          );
        })}
      </div>
      <p className="wr-p wr-in" style={d(1.9)}>
        <b>{fmtNum(busiest.workouts)}</b> workouts and <b>{fmtNum(busiest.volume_kg)} kg</b> in{' '}
        {busiest.name} alone.
      </p>
    </Slide>
  );
}

export function TopExerciseSlide({ data }) {
  const [top, ...rest] = data.top_exercises;
  return (
    <Slide theme="coral">
      <div className="wr-kicker wr-in" style={d(0)}>Your #1 exercise</div>
      <div className="wr-h wr-xl wr-slam" style={d(0.3)}>{top.exercise_type.name}</div>
      <p className="wr-p wr-in" style={d(1)}>
        <b>{fmtNum(top.sets)}</b> sets across {fmtNum(top.workouts)} workouts. At this point it’s
        a relationship. 💍
      </p>
      {rest.length > 0 && (
        <ol className="wr-rank">
          {rest.map((t, i) => (
            <li key={t.exercise_type.id} className="wr-rank-row wr-from-right" style={d(1.9 + i * 0.22)}>
              <span className="wr-rank-no">{t.rank}</span>
              <span className="wr-rank-name">{t.exercise_type.name}</span>
              <span className="wr-rank-val">{fmtNum(t.sets)} sets</span>
            </li>
          ))}
        </ol>
      )}
    </Slide>
  );
}

export function MuscleSlide({ data }) {
  const top = data.top_muscle_group;
  const groups = data.muscle_groups.slice(0, 5);
  const leg = data.leg_day;
  const legsOnTop = ['legs', 'leg', 'quads', 'glutes', 'hamstrings', 'calves'].includes(top.muscle_group);
  let legLine = `And yes, you trained legs (${fmtNum(leg.share_pct, 1)}% of your sets). Respect.`;
  if (leg.skipped) legLine = 'Leg day? Never heard of it. 🦩';
  else if (legsOnTop) legLine = 'Legs on top. Your squat rack sends its regards.';

  return (
    <Slide theme="lilac">
      <div className="wr-kicker wr-in" style={d(0)}>Your favourite muscle group</div>
      <div className="wr-emoji-xl wr-pop" style={d(0.2)}>{muscleEmoji(top.muscle_group)}</div>
      <div className="wr-h wr-xl wr-slam" style={d(0.5)}>{capitalize(top.muscle_group)}</div>
      <div className="wr-hbars">
        {groups.map((g, i) => (
          <div key={g.muscle_group} className="wr-hbar-row wr-in" style={d(1.1 + i * 0.15)}>
            <span className="wr-hbar-lbl">{capitalize(g.muscle_group)}</span>
            <span className="wr-hbar-track">
              <span
                className="wr-hbar-fill"
                style={d(1.2 + i * 0.15, { '--w': g.share_pct / groups[0].share_pct })}
              />
            </span>
            <span className="wr-hbar-val">{fmtNum(g.share_pct, 0)}%</span>
          </div>
        ))}
      </div>
      <p className="wr-p wr-in" style={d(2.5)}>{legLine}</p>
    </Slide>
  );
}

export function HeaviestSlide({ data }) {
  const lift = data.heaviest_lift;
  const c = lift.comparison;
  return (
    <Slide theme="mint">
      <div className="wr-kicker wr-in" style={d(0)}>Your heaviest lift</div>
      <div className="wr-huge wr-pop" style={d(0.15)}>
        <CountUp value={lift.weight} delay={0.15} digits={1} />
        <span className="wr-unit">kg</span>
      </div>
      <div className="wr-h wr-in" style={d(1.2)}>
        {lift.exercise_type.name} <span className="wr-dim">× {lift.reps}</span>
      </div>
      <p className="wr-p wr-in" style={d(1.5)}>on {fmtDate(lift.date, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      {c && (
        <div className="wr-card wr-pop" style={d(2.4)}>
          <span className="wr-card-emoji">{c.item.emoji}</span>
          <span>
            That’s <b>{c.phrase}</b> on one bar.
            <span className="wr-card-sub">{c.item.quip}</span>
          </span>
        </div>
      )}
    </Slide>
  );
}

export function RecordsSlide({ data }) {
  const prs = data.personal_records;
  return (
    <Slide theme="gold">
      <EmojiRain emoji="🥇" pieces={14} delay={0.6} />
      <div className="wr-kicker wr-in" style={d(0)}>Personal records</div>
      <div className="wr-huge wr-pop" style={d(0.2)}>
        <CountUp value={prs.count} delay={0.2} />
      </div>
      <div className="wr-h wr-in" style={d(1.3)}>times you beat your own best.</div>
      <p className="wr-p wr-in" style={d(1.9)}>
        Across {fmtNum(prs.exercise_types)} different exercise{prs.exercise_types !== 1 ? 's' : ''}.
        {prs.top && (
          <>
            {' '}
            {prs.top.exercise_type.name} alone: <b>{fmtNum(prs.top.count)}</b>.
          </>
        )}
      </p>
    </Slide>
  );
}

export function ImprovedSlide({ data }) {
  const m = data.most_improved;
  return (
    <Slide theme="forest">
      <div className="wr-kicker wr-in" style={d(0)}>Most improved</div>
      <div className="wr-h wr-xl wr-slam" style={d(0.3)}>{m.exercise_type.name}</div>
      <div className="wr-climb">
        <div className="wr-climb-end wr-in" style={d(0.9)}>
          <span className="wr-climb-val">{fmtNum(m.from.e1rm, 1)} kg</span>
          <span className="wr-climb-when">{m.from.name}</span>
        </div>
        <svg className="wr-climb-arrow" viewBox="0 0 120 60" aria-hidden="true">
          <path d="M6 52 C 40 50, 70 36, 108 10" pathLength="1" style={d(1.2)} />
          <path d="M94 8 L 110 9 L 104 24" pathLength="1" style={d(1.8)} />
        </svg>
        <div className="wr-climb-end is-to wr-pop" style={d(1.9)}>
          <span className="wr-climb-val">{fmtNum(m.to.e1rm, 1)} kg</span>
          <span className="wr-climb-when">{m.to.name}</span>
        </div>
      </div>
      <div className="wr-badge-big wr-pop" style={d(2.4)}>
        +<CountUp value={m.gain_pct} delay={2.4} digits={1} />%
      </div>
      <p className="wr-p wr-in" style={d(3)}>
        Estimated one-rep max. Same you, stronger version.
      </p>
    </Slide>
  );
}

export function StreakSlide({ data }) {
  const s = data.longest_streak;
  return (
    <Slide theme="fire">
      <div className="wr-kicker wr-in" style={d(0)}>Longest streak</div>
      <div className="wr-huge wr-pop" style={d(0.15)}>
        <CountUp value={s.weeks} delay={0.15} />
        <span className="wr-unit">weeks</span>
      </div>
      <div className="wr-h wr-in" style={d(0.9)}>in a row. 🔥</div>
      <div className="wr-weeks" aria-hidden="true">
        {Array.from({ length: s.weeks }, (_, i) => (
          <span key={i} className="wr-week" style={d(1.1 + i * Math.min(0.08, 1.6 / s.weeks))} />
        ))}
      </div>
      <p className="wr-p wr-in" style={d(2.9)}>
        From {fmtDate(s.start)} to {fmtDate(s.end)}, you didn’t skip a single week.
      </p>
    </Slide>
  );
}

export function HabitsSlide({ data }) {
  const day = data.favorite_weekday;
  const time = data.time_of_day;
  const maxDay = Math.max(1, ...data.weekdays.map((w) => w.workouts));
  const maxHour = Math.max(1, ...time.hours);
  return (
    <Slide theme="night">
      <div className="wr-kicker wr-in" style={d(0)}>Your habits</div>

      <div className="wr-habit wr-in" style={d(0.2)}>
        <span className="wr-habit-label">Favourite day</span>
        <span className="wr-h">{day.name}s</span>
        <span className="wr-habit-line">{WEEKDAY_LINES[day.weekday]}</span>
        <span className="wr-minibars">
          {data.weekdays.map((w, i) => (
            <span
              key={w.weekday}
              className={'wr-minibar' + (w.weekday === day.weekday ? ' is-top' : '')}
              style={d(0.5 + i * 0.05, { '--h': w.workouts / maxDay })}
              title={`${w.name}: ${w.workouts}`}
            >
              <span className="wr-minibar-lbl">{w.name.charAt(0)}</span>
            </span>
          ))}
        </span>
      </div>

      <div className="wr-habit wr-in" style={d(1.6)}>
        <span className="wr-habit-label">Favourite time</span>
        <span className="wr-h">
          <span className="wr-wiggle">{TIME_OF_DAY_EMOJI[time.code]}</span> {time.label}
        </span>
        <span className="wr-habit-line">{TIME_OF_DAY_LINES[time.code]}</span>
        <span className="wr-hours">
          {time.hours.map((n, h) => (
            <span
              key={h}
              className={'wr-hour' + (h === time.favorite_hour ? ' is-top' : '')}
              style={d(1.9 + h * 0.025, { '--h': n / maxHour })}
            />
          ))}
        </span>
        <span className="wr-habit-foot">Most often around {fmtHour(time.favorite_hour)}</span>
      </div>
    </Slide>
  );
}

export function ComebackSlide({ data }) {
  const c = data.comeback;
  return (
    <Slide theme="lime">
      <div className="wr-swap" aria-hidden="true">
        <span className="wr-swap-a">😴</span>
        <span className="wr-swap-b">🔥</span>
      </div>
      <div className="wr-kicker wr-in" style={d(0)}>The comeback</div>
      <div className="wr-h wr-in" style={d(0.3)}>
        You took <b>{fmtNum(c.gap_days)} days</b> off in {fmtDate(c.left_on, { month: 'long' })}…
      </div>
      <div className="wr-h wr-accent wr-slam" style={d(2.2)}>
        …then came back for {fmtNum(c.workouts_after)} more workout{c.workouts_after !== 1 ? 's' : ''}.
      </div>
      <p className="wr-p wr-in" style={d(3.2)}>
        Back on {fmtDate(c.returned_on)}. Falling off is normal. Getting back on is the hard part.
      </p>
    </Slide>
  );
}

export function SessionSlide({ data }) {
  const s = data.biggest_session;
  return (
    <Slide theme="mint">
      <div className="wr-kicker wr-in" style={d(0)}>Your biggest session</div>
      <div className="wr-h wr-xl wr-slam" style={d(0.25)}>{s.name}</div>
      <p className="wr-p wr-in" style={d(0.8)}>
        {fmtDate(s.date, { weekday: 'long', day: 'numeric', month: 'long' })}
      </p>
      <div className="wr-chips wr-in" style={d(1)}>
        <span className="wr-chip">{fmtNum(s.exercises)} exercises</span>
        <span className="wr-chip">{fmtNum(s.sets)} sets</span>
        <span className="wr-chip">{fmtNum(s.reps)} reps</span>
      </div>
      <div className="wr-huge wr-pop" style={d(1.4)}>
        <CountUp value={s.volume_kg} delay={1.4} />
        <span className="wr-unit">kg</span>
      </div>
      {s.comparison && (
        <p className="wr-p wr-in" style={d(2.7)}>
          in one session. That’s {s.comparison.phrase}&nbsp;{s.comparison.item.emoji}
        </p>
      )}
    </Slide>
  );
}

function SessionCard({ label, session, className, delay }) {
  return (
    <div className={'wr-vs-card ' + className} style={d(delay)}>
      <span className="wr-vs-label">{label}</span>
      <span className="wr-vs-name">{session.name}</span>
      <span className="wr-vs-date">{fmtDate(session.date, { day: 'numeric', month: 'short' })}</span>
      <span className="wr-vs-stat">
        <b>{fmtNum(session.sets)}</b> sets
      </span>
      <span className="wr-vs-stat">
        <b>{fmtNum(session.volume_kg)}</b> kg
      </span>
    </div>
  );
}

export function ThenNowSlide({ data }) {
  const { first, latest } = data.first_and_latest;
  return (
    <Slide theme="lilac">
      <div className="wr-kicker wr-in" style={d(0)}>Then and now</div>
      <div className="wr-h wr-in" style={d(0.2)}>Where it started, and where you are now.</div>
      <div className="wr-vs">
        <SessionCard label="Day one" session={first} className="wr-from-left" delay={0.7} />
        <span className="wr-vs-mid wr-pop" style={d(1.3)}>→</span>
        <SessionCard label="Latest" session={latest} className="is-now wr-from-right" delay={1.5} />
      </div>
    </Slide>
  );
}

const PERCENTILE_ROWS = [
  ['workouts_top_pct', 'Workouts'],
  ['sets_top_pct', 'Sets'],
  ['volume_top_pct', 'Weight lifted'],
];

export function PercentileSlide({ data }) {
  const p = data.percentiles;
  const [bestKey, bestLabel] = PERCENTILE_ROWS.reduce((a, b) => (p[b[0]] < p[a[0]] ? b : a));
  return (
    <Slide theme="sun">
      <div className="wr-kicker wr-in" style={d(0)}>Among everyone on Grove</div>
      <div className="wr-ring wr-pop" style={d(0.2)}>
        <span className="wr-ring-dash" aria-hidden="true" />
        <span className="wr-ring-text">
          <span className="wr-ring-top">Top</span>
          <span className="wr-ring-num">{p[bestKey]}%</span>
        </span>
      </div>
      <div className="wr-h wr-in" style={d(1)}>for {bestLabel.toLowerCase()}.</div>
      <div className="wr-pct-list">
        {PERCENTILE_ROWS.map(([key, label], i) => (
          <div key={key} className="wr-pct-row wr-in" style={d(1.5 + i * 0.2)}>
            <span className="wr-pct-lbl">{label}</span>
            <span className="wr-hbar-track">
              <span className="wr-hbar-fill" style={d(1.6 + i * 0.2, { '--w': (101 - p[key]) / 100 })} />
            </span>
            <span className="wr-pct-val">Top {p[key]}%</span>
          </div>
        ))}
      </div>
      <p className="wr-p wr-small wr-in" style={d(2.4)}>
        Out of {fmtNum(p.users)} people who trained in {data.year}.
      </p>
    </Slide>
  );
}

export function PersonalitySlide({ data, onReplay, onShare, onClose }) {
  const p = data.personality;
  const top = data.top_exercises[0];
  return (
    <Slide theme="forest" className="wr-finale">
      <Confetti delay={0.9} />
      <div className="wr-kicker wr-in" style={d(0)}>Your lifter personality</div>
      <div className="wr-persona wr-flip" style={d(0.3)}>
        <span className="wr-persona-emoji">{p.emoji}</span>
        <span className="wr-persona-title">{p.title}</span>
        <span className="wr-persona-tag">{p.tagline}</span>
        <span className="wr-persona-reason">{p.reason}</span>
        <span className="wr-persona-stats">
          <span>
            <b>{fmtNum(data.totals.workouts)}</b> workouts
          </span>
          <span>
            <b>{fmtCompact(data.totals.volume_kg)}</b> kg lifted
          </span>
          {top && (
            <span>
              <b>#1</b> {top.exercise_type.name}
            </span>
          )}
          {data.longest_streak && (
            <span>
              <b>{data.longest_streak.weeks}</b> week streak
            </span>
          )}
        </span>
      </div>
      <div className="wr-actions wr-in" style={d(1.6)}>
        <button className="wr-btn" onClick={onReplay}>↺ Replay</button>
        <button className="wr-btn" onClick={onShare}>Share</button>
        <button className="wr-btn wr-btn-solid" onClick={onClose}>Done</button>
      </div>
    </Slide>
  );
}

export function LockedSlide({ data, onClose }) {
  const missing = Math.max(1, data.min_workouts - data.totals.workouts);
  return (
    <Slide theme="forest">
      <FloatingEmojis items={['🔒', '🏋️', '⏳', '🌱']} />
      <div className="wr-kicker wr-in" style={d(0)}>{data.year} Wrapped</div>
      <div className="wr-emoji-xl wr-pop" style={d(0.2)}>🌱</div>
      {data.year_complete ? (
        <>
          <div className="wr-h wr-in" style={d(0.5)}>Not enough reps in {data.year}.</div>
          <p className="wr-p wr-in" style={d(0.8)}>
            You logged <b>{fmtNum(data.totals.workouts)}</b> workout{data.totals.workouts !== 1 ? 's' : ''} that
            year. A Wrapped needs at least {data.min_workouts}.
          </p>
        </>
      ) : (
        <>
          <div className="wr-h wr-in" style={d(0.5)}>Almost there.</div>
          <p className="wr-p wr-in" style={d(0.8)}>
            Log <b>{missing}</b> more workout{missing !== 1 ? 's' : ''} this year to unlock your Wrapped.
            We’ll be here.
          </p>
        </>
      )}
      <div className="wr-actions wr-in" style={d(1.2)}>
        <button className="wr-btn wr-btn-solid" onClick={onClose}>Back to training</button>
      </div>
    </Slide>
  );
}
