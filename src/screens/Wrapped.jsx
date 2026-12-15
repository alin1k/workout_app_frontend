import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useApp } from '../context/AppContext.jsx';
import { shareText, useWrapped, wrappedSeasonYear } from '../lib/wrapped.js';
import Icon from '../components/Icon.jsx';
import {
  ComebackSlide,
  HabitsSlide,
  HeaviestSlide,
  ImprovedSlide,
  IntroSlide,
  LockedSlide,
  MonthsSlide,
  MuscleSlide,
  PercentileSlide,
  PersonalitySlide,
  RecordsSlide,
  SessionSlide,
  StreakSlide,
  ThenNowSlide,
  TopExerciseSlide,
  TotalsSlide,
  VolumeSlide,
} from '../components/WrappedSlides.jsx';

const DEFAULT_MS = 6500;
// Press longer than this and it's a hold (pause), not a tap (next / previous).
const HOLD_MS = 220;
// "Top 80%" isn't much of a brag: only show the slide when it is one.
const PERCENTILE_SHOW_AT = 50;

// The story, in order. A slide whose section has no data is left out, so a
// short year still plays smoothly. `ms: null` means "wait for the user".
function buildSlides(data, ctx) {
  const slides = [];
  const add = (id, node, ms = DEFAULT_MS) => slides.push({ id, node, ms });

  add('intro', <IntroSlide data={data} username={ctx.username} />, 5200);
  add('totals', <TotalsSlide data={data} />);
  if (data.volume_comparison) add('volume', <VolumeSlide data={data} />, 9500);
  if (data.busiest_month) add('months', <MonthsSlide data={data} />);
  if (data.top_exercises.length) add('top', <TopExerciseSlide data={data} />, 7000);
  if (data.top_muscle_group) add('muscles', <MuscleSlide data={data} />, 7500);
  if (data.heaviest_lift) add('heaviest', <HeaviestSlide data={data} />, 7500);
  if (data.personal_records?.count > 0) add('records', <RecordsSlide data={data} />);
  if (data.most_improved) add('improved', <ImprovedSlide data={data} />, 7000);
  if (data.longest_streak?.weeks >= 2) add('streak', <StreakSlide data={data} />);
  if (data.favorite_weekday && data.time_of_day) add('habits', <HabitsSlide data={data} />, 9000);
  if (data.comeback) add('comeback', <ComebackSlide data={data} />, 7500);
  if (data.biggest_session?.volume_kg > 0) add('session', <SessionSlide data={data} />);
  if (data.first_and_latest) add('then-now', <ThenNowSlide data={data} />);
  const p = data.percentiles;
  if (p && Math.min(p.workouts_top_pct, p.sets_top_pct, p.volume_top_pct) <= PERCENTILE_SHOW_AT) {
    add('percentile', <PercentileSlide data={data} />);
  }
  if (data.personality) {
    add(
      'personality',
      <PersonalitySlide data={data} onReplay={ctx.onReplay} onShare={ctx.onShare} onClose={ctx.onClose} />,
      null
    );
  }
  return slides;
}

function StoryPlayer({ slides, onClose }) {
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false);
  const [hidden, setHidden] = useState(() => document.hidden);
  const holdTimer = useRef(null);
  const holding = useRef(false);
  const paused = held || hidden;
  const slide = slides[index];
  const last = index === slides.length - 1;

  const next = useCallback(() => setIndex((i) => Math.min(i + 1, slides.length - 1)), [slides.length]);
  const prev = useCallback(() => setIndex((i) => Math.max(i - 1, 0)), []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        next();
      } else if (e.key === 'ArrowLeft') {
        prev();
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    const onVisibility = () => setHidden(document.hidden);
    window.addEventListener('keydown', onKey);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [next, prev, onClose]);

  useEffect(() => () => clearTimeout(holdTimer.current), []);

  // Tap the left third to go back, anywhere else to go forward; press and
  // hold to pause. Buttons inside a slide handle their own clicks.
  const isControl = (e) => e.target.closest('button, a, input');
  const onPointerDown = (e) => {
    if (isControl(e)) return;
    clearTimeout(holdTimer.current);
    holding.current = false;
    holdTimer.current = setTimeout(() => {
      holding.current = true;
      setHeld(true);
    }, HOLD_MS);
  };
  const onPointerUp = (e) => {
    if (isControl(e)) return;
    clearTimeout(holdTimer.current);
    if (holding.current) {
      holding.current = false;
      setHeld(false);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    if (e.clientX - rect.left < rect.width * 0.3) prev();
    else next();
  };
  const onPointerCancel = () => {
    clearTimeout(holdTimer.current);
    holding.current = false;
    setHeld(false);
  };

  return (
    <div
      className={'wr-stage' + (paused ? ' is-paused' : '')}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      onPointerLeave={held ? onPointerCancel : undefined}
      onContextMenu={(e) => e.preventDefault()}
    >
      <div className="wr-top">
        <div className="wr-bars-top" role="progressbar" aria-valuemin={1} aria-valuemax={slides.length} aria-valuenow={index + 1}>
          {slides.map((s, i) => (
            <span key={s.id} className="wr-seg">
              {i < index && <span className="wr-seg-fill is-done" />}
              {i === index && (
                <span
                  key={s.id}
                  className={'wr-seg-fill ' + (s.ms ? 'is-running' : 'is-done')}
                  style={s.ms ? { animationDuration: `${s.ms}ms` } : undefined}
                  onAnimationEnd={s.ms && !last ? next : undefined}
                />
              )}
            </span>
          ))}
        </div>
        <div className="wr-top-row">
          <span className="wr-brand">
            <Icon name="leaf" size={15} stroke={2.4} /> Wrapped
          </span>
          {held && <span className="wr-paused">Paused</span>}
          <button className="wr-close" onClick={onClose} aria-label="Close Wrapped">
            <Icon name="x" size={20} stroke={2.4} />
          </button>
        </div>
      </div>

      <div key={slide.id} className="wr-slide-wrap" aria-live="polite">
        {slide.node}
      </div>
    </div>
  );
}

function Wrapped() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { user } = useAuth();
  const { flash } = useApp();
  const year = Number(params.get('year')) || wrappedSeasonYear() || new Date().getFullYear();
  const { status, data, error, retry } = useWrapped(year, { fresh: true });
  // Bumping the run remounts the player: back to slide one, animations anew.
  const [run, setRun] = useState(0);

  const close = useCallback(() => {
    if (window.history.state?.idx > 0) navigate(-1);
    else navigate('/', { replace: true });
  }, [navigate]);

  const share = async () => {
    const text = shareText(data);
    try {
      if (navigator.share) {
        await navigator.share({ title: `My ${data.year} on Grove`, text });
        return;
      }
      await navigator.clipboard.writeText(text);
      flash('Copied your recap', 'check');
    } catch (e) {
      // Closing the share sheet isn't an error worth a toast.
      if (e?.name !== 'AbortError') flash('Couldn’t share right now', 'alert');
    }
  };

  if (status !== 'ready') {
    return (
      <div className="wr-screen">
        <div className="wr-slide wr-t-forest wr-loading">
          <button className="wr-close wr-close-float" onClick={close} aria-label="Close Wrapped">
            <Icon name="x" size={20} stroke={2.4} />
          </button>
          {status === 'error' ? (
            <div className="wr-slide-inner">
              <div className="wr-emoji-xl">🫠</div>
              <div className="wr-h">Couldn’t load your Wrapped.</div>
              <p className="wr-p">{error?.message || 'Try again in a moment.'}</p>
              <div className="wr-actions">
                <button className="wr-btn wr-btn-solid" onClick={retry}>Try again</button>
              </div>
            </div>
          ) : (
            <div className="wr-slide-inner wr-center">
              <div className="wr-loader" aria-hidden="true">🏋️</div>
              <div className="wr-p">Counting every rep…</div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (!data.eligible) {
    return (
      <div className="wr-screen">
        <div className="wr-stage">
          <button className="wr-close wr-close-float" onClick={close} aria-label="Close Wrapped">
            <Icon name="x" size={20} stroke={2.4} />
          </button>
          <LockedSlide data={data} onClose={close} />
        </div>
      </div>
    );
  }

  const slides = buildSlides(data, {
    username: user?.username,
    onReplay: () => setRun((n) => n + 1),
    onShare: share,
    onClose: close,
  });

  return (
    <div className="wr-screen">
      <StoryPlayer key={run} slides={slides} onClose={close} />
    </div>
  );
}

export default Wrapped;
