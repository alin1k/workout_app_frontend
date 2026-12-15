import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import {
  dismissWrapped,
  isWrappedDismissed,
  useWrapped,
  wrappedSeasonYear,
} from '../lib/wrapped.js';
import Icon from './Icon.jsx';

// Little sparkles drifting behind the banner text. Fixed positions so every
// render looks the same (no Math.random in render).
const SPARKS = [
  { x: 8, y: 70, d: 0, s: 1 },
  { x: 22, y: 20, d: 1.4, s: 0.7 },
  { x: 41, y: 82, d: 0.6, s: 0.8 },
  { x: 58, y: 14, d: 2.1, s: 1.1 },
  { x: 74, y: 76, d: 1.1, s: 0.6 },
  { x: 90, y: 30, d: 2.6, s: 0.9 },
];

function WrappedBanner() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const year = wrappedSeasonYear();
  const [dismissed, setDismissed] = useState(() => !!user && !!year && isWrappedDismissed(user.id, year));
  const { status, data } = useWrapped(dismissed ? null : year);

  if (!year || dismissed || status !== 'ready' || !data?.eligible) return null;

  const open = () => navigate('/wrapped');
  const dismiss = (e) => {
    e.stopPropagation();
    dismissWrapped(user.id, year);
    setDismissed(true);
  };

  return (
    <div
      className="wr-banner"
      role="button"
      tabIndex={0}
      onClick={open}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      }}
      aria-label={`Open your ${year} Wrapped`}
    >
      <span className="wr-banner-shine" aria-hidden="true" />
      {SPARKS.map((p, i) => (
        <span
          key={i}
          className="wr-banner-spark"
          aria-hidden="true"
          style={{ left: `${p.x}%`, top: `${p.y}%`, '--d': `${p.d}s`, '--s': p.s }}
        />
      ))}

      <span className="wr-banner-badge" aria-hidden="true">
        <span className="wr-banner-emoji">🎁</span>
      </span>

      <span className="wr-banner-body">
        <span className="wr-banner-kicker">
          <span className="wr-banner-year">{year}</span> Wrapped is here
        </span>
        {/* No numbers here: everything stays a surprise for the story. */}
        <span className="wr-banner-title">
          Your year in lifts is ready. <b>No peeking.</b>
        </span>
      </span>

      <span className="wr-banner-play" aria-hidden="true">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
          <path d="M7 4.5v15a1 1 0 0 0 1.53.85l12-7.5a1 1 0 0 0 0-1.7l-12-7.5A1 1 0 0 0 7 4.5Z" />
        </svg>
      </span>

      <button className="wr-banner-close" onClick={dismiss} aria-label="Hide this banner">
        <Icon name="x" size={13} stroke={2.6} />
      </button>
    </div>
  );
}

export default WrappedBanner;
