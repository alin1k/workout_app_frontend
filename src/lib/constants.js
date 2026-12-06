// UI-only enum for the muscle-group dropdown in NewTypeForm. The backend
// accepts any string for `muscle_group` — this list just shapes the picker.
export const MUSCLE_GROUPS = ['chest', 'back', 'legs', 'shoulders', 'arms', 'core'];

// Mirror the backend's User model rules (username validator, set_password)
// so most rejections never leave the client.
export const MIN_USERNAME_LENGTH = 3;
export const MAX_USERNAME_LENGTH = 64;
export const MIN_PASSWORD_LENGTH = 8;

// Reps in reserve, optional per set. Mirrors the backend's 0–3 range on
// ExerciseSet.rir: 3 means "more than 2 reps left" and is shown as "2+".
export const RIR_OPTIONS = [
  { value: 0, label: '0' },
  { value: 1, label: '1' },
  { value: 2, label: '2' },
  { value: 3, label: '2+' },
];
