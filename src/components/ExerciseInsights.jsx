/* eslint-disable react-hooks/set-state-in-effect */
import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../lib/api.js';
import ExerciseProgress from './ExerciseProgress.jsx';
import SessionHistory from './SessionHistory.jsx';

const SESSIONS_PAGE_SIZE = 3;

// Progress overview (chart + personal best + past sessions) for a single
// exercise type. The chart and the session history come from separate
// endpoints: the chart needs the whole history at once, the sessions are paged.
// `currentWorkoutId` is the workout being logged: its own sets are what you can
// already see on the card, so the history skips it and starts at the one before.
// `onFirstSession` gets the most recent past session (or null) once known.
function ExerciseInsights({ type, currentWorkoutId, onFirstSession }) {
  const [status, setStatus] = useState('loading'); // loading | error | ready
  const [progress, setProgress] = useState(null);

  const [sessStatus, setSessStatus] = useState('loading'); // loading | error | ready
  const [sessions, setSessions] = useState([]);
  const [sessHasNext, setSessHasNext] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  // Guards against a stale page landing after a retry / exercise change.
  const sessReqRef = useRef(0);
  const onFirstRef = useRef(onFirstSession);
  useEffect(() => {
    onFirstRef.current = onFirstSession;
  });

  const fetchProgress = useCallback(async () => {
    setStatus('loading');
    const { data, error } = await api.get(`/dashboard/progress/${type.id}`);
    if (error) {
      setProgress(null);
      setStatus('error');
      return;
    }
    setProgress(data);
    setStatus('ready');
  }, [type.id]);

  const sessionsUrl = useCallback(
    (offset) => {
      const params = new URLSearchParams({ limit: SESSIONS_PAGE_SIZE, offset });
      if (currentWorkoutId != null) params.set('exclude_workout_id', currentWorkoutId);
      return `/dashboard/progress/${type.id}/sessions?${params}`;
    },
    [type.id, currentWorkoutId]
  );

  const fetchSessions = useCallback(async () => {
    const id = ++sessReqRef.current;
    setSessStatus('loading');
    setLoadingMore(false);
    const { data, error } = await api.get(sessionsUrl(0));
    if (id !== sessReqRef.current) return;
    if (error) {
      setSessions([]);
      setSessHasNext(false);
      setSessStatus('error');
      return;
    }
    const list = data?.data || [];
    setSessions(list);
    setSessHasNext(!!data?.pagination?.has_next);
    setSessStatus('ready');
    onFirstRef.current?.(list[0] || null);
  }, [sessionsUrl]);

  const loadMoreSessions = async () => {
    const id = ++sessReqRef.current;
    setLoadingMore(true);
    const { data, error } = await api.get(sessionsUrl(sessions.length));
    if (id !== sessReqRef.current) return;
    setLoadingMore(false);
    if (error) return;
    setSessions((xs) => [...xs, ...(data?.data || [])]);
    setSessHasNext(!!data?.pagination?.has_next);
  };

  useEffect(() => {
    fetchProgress();
  }, [fetchProgress]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  return (
    <div className="col gap12">
      <ExerciseProgress status={status} progress={progress} onRetry={fetchProgress} />
      {status === 'ready' && (
        <SessionHistory
          status={sessStatus}
          sessions={sessions}
          hasNext={sessHasNext}
          loadingMore={loadingMore}
          onLoadMore={loadMoreSessions}
          onRetry={fetchSessions}
          hasHistory={(progress?.series?.length ?? 0) > 0}
        />
      )}
    </div>
  );
}

export default ExerciseInsights;
