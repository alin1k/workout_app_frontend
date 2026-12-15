// The yearly Wrapped: when it is shown, how its data is loaded, and the bits
// of copy the slides share. The numbers themselves come from
// GET /dashboard/wrapped; this file only decides how to present them.
import { useEffect, useState } from 'react';
import { api } from './api.js';
import { useAuth } from '../context/AuthContext.jsx';

// The year the banner celebrates: December shows the year that is ending,
// January the one that just ended. The rest of the year there is no banner.
export function wrappedSeasonYear(now = new Date()) {
  const month = now.getMonth();
  if (month === 11) return now.getFullYear();
  if (month === 0) return now.getFullYear() - 1;
  return null;
}

export function viewerTimezone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

// One request per user + year for the whole session: the banner and the
// story share it. The story screen asks for a fresh copy so workouts logged
// since the banner loaded are counted.
const cache = new Map();

function load(key, year, tz, fresh) {
  if (!fresh && cache.has(key)) return cache.get(key);
  const request = api
    .get(`/dashboard/wrapped?year=${year}&tz=${encodeURIComponent(tz)}`)
    .then((result) => {
      if (result.error) cache.delete(key);
      return result;
    });
  cache.set(key, request);
  return request;
}

export function useWrapped(year, { fresh = false } = {}) {
  const { user } = useAuth();
  const tz = viewerTimezone();
  const key = user && year ? `${user.id}|${year}|${tz}` : null;
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ key: null, status: 'idle', data: null, error: null });

  useEffect(() => {
    if (!key) return undefined;
    let alive = true;
    load(key, year, tz, fresh || attempt > 0).then(({ data, error }) => {
      if (alive) setState({ key, status: error ? 'error' : 'ready', data, error });
    });
    return () => {
      alive = false;
    };
  }, [key, year, tz, fresh, attempt]);

  const retry = () => setAttempt((n) => n + 1);
  if (!key) return { status: 'idle', data: null, error: null, retry };
  // A result for another user or year is never shown, even for one render.
  if (state.key !== key) return { status: 'loading', data: null, error: null, retry };
  return { ...state, retry };
}

// Dismissing the banner hides it for that year only (it can still be opened
// from the Account screen).
const dismissKey = (userId, year) => `grove.wrapped.dismissed.${userId}.${year}`;

export function isWrappedDismissed(userId, year) {
  try {
    return localStorage.getItem(dismissKey(userId, year)) === '1';
  } catch {
    return false;
  }
}

export function dismissWrapped(userId, year) {
  try {
    localStorage.setItem(dismissKey(userId, year), '1');
  } catch {
    /* private mode: it just comes back next visit */
  }
}

// ---- formatting + shared copy ---------------------------------------------

export function fmtNum(n, digits = 0) {
  if (n == null) return '';
  return Number(n).toLocaleString(undefined, { maximumFractionDigits: digits });
}

// 1.2M, 34K: for tight spots like the recap card.
export function fmtCompact(n) {
  if (n == null) return '';
  return Number(n).toLocaleString(undefined, { notation: 'compact', maximumFractionDigits: 1 });
}

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

export function fmtDate(iso, opts = { day: 'numeric', month: 'long' }) {
  if (!iso) return '';
  // Plain YYYY-MM-DD dates are calendar days: parse them as local midnight,
  // not UTC, or they can show up a day early west of Greenwich.
  const d = /^\d{4}-\d{2}-\d{2}$/.test(iso) ? new Date(`${iso}T00:00:00`) : new Date(iso);
  return d.toLocaleDateString(undefined, opts);
}

export function fmtHour(hour) {
  const d = new Date();
  d.setHours(hour, 0, 0, 0);
  return d.toLocaleTimeString(undefined, { hour: 'numeric' });
}

export function capitalize(text) {
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : '';
}

export const WEEKDAY_LINES = [
  'New week, new you. Every single week.',
  'The most underrated day of the week, and you knew it.',
  'Hump day? More like pump day.',
  'The gym is all yours while everyone else saves themselves for Friday.',
  'Friday night plans: heavy ones.',
  'Weekend warrior. Literally.',
  'Day of rest? Never heard of her.',
];

export const TIME_OF_DAY_EMOJI = {
  early_bird: '🐦',
  morning: '☀️',
  afternoon: '🌤️',
  evening: '🌆',
  night_owl: '🦉',
};

export const TIME_OF_DAY_LINES = {
  early_bird: 'Lifting while the rest of the world hits snooze.',
  morning: 'Coffee, then iron. In that order.',
  afternoon: 'Lunch break? Lift break.',
  evening: 'Clock out, clock in.',
  night_owl: 'The gym after dark is a different place. You know.',
};

const MUSCLE_EMOJI = {
  chest: '🛡️',
  back: '🦍',
  legs: '🦵',
  leg: '🦵',
  quads: '🦵',
  hamstrings: '🦵',
  glutes: '🍑',
  calves: '🦵',
  arms: '💪',
  biceps: '💪',
  triceps: '💪',
  shoulders: '🥥',
  core: '🍫',
  abs: '🍫',
};

export function muscleEmoji(group) {
  return MUSCLE_EMOJI[group] ?? '✨';
}

// Plain-text recap for the share button.
export function shareText(data) {
  const lines = [`My ${data.year} on Grove 🌿`];
  lines.push(`${fmtNum(data.totals.workouts)} workouts · ${fmtNum(data.totals.sets)} sets`);
  if (data.volume_comparison) {
    lines.push(
      `${fmtNum(data.totals.volume_kg)} kg lifted. That's ${data.volume_comparison.phrase} ${data.volume_comparison.item.emoji}`
    );
  }
  if (data.top_exercises[0]) lines.push(`#1 exercise: ${data.top_exercises[0].exercise_type.name}`);
  if (data.personality) lines.push(`${data.personality.emoji} ${data.personality.title}`);
  return lines.join('\n');
}
