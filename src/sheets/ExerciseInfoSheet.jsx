import Sheet from '../components/Sheet.jsx';
import ExerciseInsights from '../components/ExerciseInsights.jsx';

// Progress overview for a single exercise type, opened from the info button on
// an exercise card.
function ExerciseInfoSheet({ type, currentWorkoutId, onClose }) {
  return (
    <Sheet title={type.name} subtitle={type.muscle_group || 'Exercise'} onClose={onClose}>
      <ExerciseInsights type={type} currentWorkoutId={currentWorkoutId} />
    </Sheet>
  );
}

export default ExerciseInfoSheet;
