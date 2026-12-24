import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { AppProvider, useApp } from './context/AppContext.jsx';
import RequireAuth from './components/RequireAuth.jsx';
import RequireAdmin from './components/RequireAdmin.jsx';
import StageBackdrop from './components/StageBackdrop.jsx';
import TabBar from './components/TabBar.jsx';
import Toast from './components/Toast.jsx';
import Confirm from './components/Confirm.jsx';
import Login from './screens/Login.jsx';
import WorkoutsList from './screens/WorkoutsList.jsx';
import WorkoutDetail from './screens/WorkoutDetail.jsx';
import Progress from './screens/Progress.jsx';
import Account from './screens/Account.jsx';
import ResetPassword from './screens/ResetPassword.jsx';
import AdminArea from './screens/AdminArea.jsx';
import Wrapped from './screens/Wrapped.jsx';
import WorkoutForm from './sheets/WorkoutForm.jsx';
import ExercisePicker from './sheets/ExercisePicker.jsx';
import ExerciseInfoSheet from './sheets/ExerciseInfoSheet.jsx';
import WarmupEditSheet from './sheets/WarmupEditSheet.jsx';
import EditProfileSheet from './sheets/EditProfileSheet.jsx';

function GlobalOverlays() {
  const {
    workouts,
    types,
    muscleGroups,
    typesStatus,
    typesError,
    typesHasNext,
    typesLoadingMore,
    fetchTypes,
    loadMoreTypes,
    searchTypes,
    toast,
    confirm,
    sheet,
    closeConfirm,
    closeSheet,
    createWorkout,
    saveWorkout,
    addExercise,
    createType,
    currentWorkout,
    updateWarmup,
  } = useApp();
  const navigate = useNavigate();

  const editingWorkout =
    sheet?.kind === 'editWorkout' ? workouts.find((w) => w.id === sheet.workoutId) : null;

  const warmupExercise =
    sheet?.kind === 'editWarmup' && currentWorkout?.id === sheet.workoutId
      ? currentWorkout.exercises.find((e) => e.id === sheet.exerciseId)
      : null;

  return (
    <>
      {sheet?.kind === 'newWorkout' && (
        <WorkoutForm
          onSave={async (data) => {
            const result = await createWorkout(data);
            if (result.error) return result;
            navigate(`/workouts/${result.id}`);
            return result;
          }}
          onClose={closeSheet}
        />
      )}
      {sheet?.kind === 'editWorkout' && editingWorkout && (
        <WorkoutForm
          initial={editingWorkout}
          onSave={(data) => saveWorkout(editingWorkout.id, data)}
          onClose={closeSheet}
        />
      )}
      {sheet?.kind === 'addExercise' && (
        <ExercisePicker
          workoutId={sheet.workoutId}
          types={types}
          muscleGroups={muscleGroups}
          typesStatus={typesStatus}
          typesError={typesError}
          typesHasNext={typesHasNext}
          typesLoadingMore={typesLoadingMore}
          fetchTypes={fetchTypes}
          loadMoreTypes={loadMoreTypes}
          searchTypes={searchTypes}
          onPick={(type, warmup) => addExercise(sheet.workoutId, type, warmup)}
          onCreateType={(data) => createType(sheet.workoutId, data, { add: false })}
          onClose={closeSheet}
        />
      )}

      {sheet?.kind === 'exerciseInfo' && sheet.type && (
        <ExerciseInfoSheet
          type={sheet.type}
          currentWorkoutId={sheet.workoutId}
          onClose={closeSheet}
        />
      )}

      {sheet?.kind === 'editWarmup' && warmupExercise && (
        <WarmupEditSheet
          exercise={warmupExercise}
          workoutId={sheet.workoutId}
          onSave={(warmup) => updateWarmup(warmupExercise.id, warmup)}
          onClose={closeSheet}
        />
      )}

      {sheet?.kind === 'editProfile' && <EditProfileSheet onClose={closeSheet} />}

      {confirm && <Confirm {...confirm} onCancel={closeConfirm} />}
      <Toast message={toast?.message} icon={toast?.icon} />
    </>
  );
}

function ProtectedShell() {
  const { pathname } = useLocation();
  const showTabBar = ['/', '/progress', '/account'].includes(pathname);

  return (
    <AppProvider>
      <Routes>
        <Route path="/" element={<WorkoutsList />} />
        <Route path="/workouts/:id" element={<WorkoutDetail />} />
        <Route path="/progress" element={<Progress />} />
        <Route path="/account" element={<Account />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/wrapped" element={<Wrapped />} />
        {/* Mirrors the RequireAuth + shell shape one level up. Must live
            inside ProtectedShell: the admin screens use useApp() for flash
            and openConfirm, and rely on GlobalOverlays to render them. */}
        <Route
          path="/admin/*"
          element={
            <RequireAdmin>
              <AdminArea />
            </RequireAdmin>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {showTabBar && <TabBar />}
      <GlobalOverlays />
    </AppProvider>
  );
}

function App() {
  return (
    <div className="stage">
      <StageBackdrop />
      <div className="app-root">
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/*"
              element={
                <RequireAuth>
                  <ProtectedShell />
                </RequireAuth>
              }
            />
          </Routes>
        </AuthProvider>
      </div>
    </div>
  );
}

export default App;
