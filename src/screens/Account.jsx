import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useApp } from '../context/AppContext.jsx';
import Icon from '../components/Icon.jsx';
import IconButton from '../components/IconButton.jsx';
import UserAvatar from '../components/UserAvatar.jsx';
import ActivityGrid from '../components/ActivityGrid.jsx';
import { useWrapped, wrappedSeasonYear } from '../lib/wrapped.js';

function Header() {
  return (
    <header className="appbar">
      <div className="grow row gap10">
        <span className="appbar-mark">
          <Icon name="user" size={21} />
        </span>
        <div>
          <div className="display-lg" style={{ fontSize: 21, lineHeight: 1 }}>Account</div>
          <div className="muted" style={{ fontSize: 12.5, fontWeight: 600, whiteSpace: 'nowrap' }}>
            Profile and settings
          </div>
        </div>
      </div>
    </header>
  );
}

function Account() {
  const { user, logout } = useAuth();
  const { openSheet } = useApp();
  const navigate = useNavigate();

  const wrappedYear = wrappedSeasonYear();
  const wrapped = useWrapped(wrappedYear);
  const showWrapped = wrapped.status === 'ready' && wrapped.data?.eligible;

  const [activityStatus, setActivityStatus] = useState('loading'); // loading | error | ready
  const [sessions, setSessions] = useState([]);

  const fetchActivity = useCallback(async () => {
    setActivityStatus('loading');
    const { data, error } = await api.get('/dashboard/activity');
    if (error) {
      setActivityStatus('error');
      return;
    }
    setSessions(data.sessions);
    setActivityStatus('ready');
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchActivity();
  }, [fetchActivity]);

  return (
    <>
      <Header />
      <div className="scroll">
        <div className="page">
          <div className="col gap14 fade-in">
            <div className="card acct-profile">
              <UserAvatar code={user?.avatar_code} size={52} />
              <div className="grow">
                <div className="acct-name">{user?.username}</div>
                {user?.is_admin && <span className="chip">admin</span>}
              </div>
              <IconButton
                name="pencil"
                size={19}
                label="Edit profile"
                onClick={() => openSheet({ kind: 'editProfile' })}
              />
            </div>

            {activityStatus === 'loading' && (
              <div className="card act-card skeleton" aria-busy="true" aria-label="Loading activity" />
            )}
            {activityStatus === 'error' && (
              <div className="card act-card act-error">
                <span className="muted">Couldn’t load your activity.</span>
                <button className="btn btn-soft" onClick={fetchActivity}>
                  <Icon name="repeat" size={16} /> Retry
                </button>
              </div>
            )}
            {activityStatus === 'ready' && <ActivityGrid sessions={sessions} />}

            {showWrapped && (
              <div className="card acct-list fade-in">
                <button className="acct-row acct-row-wrapped" onClick={() => navigate('/wrapped')}>
                  <span className="acct-row-emoji" aria-hidden="true">🎁</span>
                  <span className="grow">Your {wrappedYear} Wrapped</span>
                  <span className="acct-row-new">New</span>
                  <Icon name="chevronRight" size={18} className="acct-row-go" />
                </button>
              </div>
            )}

            <div className="card acct-list">
              {user?.is_admin && (
                <button className="acct-row" onClick={() => navigate('/admin')}>
                  <Icon name="layers" size={19} />
                  <span className="grow">Admin</span>
                  <Icon name="chevronRight" size={18} className="acct-row-go" />
                </button>
              )}
              <button className="acct-row" onClick={() => navigate('/reset-password')}>
                <Icon name="key" size={19} />
                <span className="grow">Reset password</span>
                <Icon name="chevronRight" size={18} className="acct-row-go" />
              </button>
            </div>

            <div className="card acct-list">
              <button className="acct-row acct-row-danger" onClick={logout}>
                <Icon name="logout" size={19} />
                <span className="grow">Log out</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Account;
