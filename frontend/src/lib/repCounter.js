/**
 * Counts exercise reps from body landmarks (MediaPipe Pose numbering).
 *
 * It follows the peaks and valleys of a joint angle. A rep is a peak, then a valley, then a return:
 * the limb must start fairly straight (`top`), bend past `count`, and come back up most of the way.
 * Looking at the size of the swing, not only at fixed angles, keeps it working for people and
 * cameras that never show a perfectly straight arm. A rep is full range when the valley passes `full`.
 */
export const EXERCISES = {
  SQUAT: { name: 'Squats', joints: [[23, 25, 27], [24, 26, 28]], combine: 'mean', top: 140, count: 125, full: 100, swing: 35, shallow: 'Go a little deeper', setup: 'Stand side-on or at an angle, with your whole body in view.' },
  CURL: { name: 'Bicep curls', joints: [[11, 13, 15], [12, 14, 16]], combine: 'min', top: 122, count: 105, full: 90, swing: 35, shallow: 'Curl all the way up', setup: 'Face the camera, with your arms and hips in view.' },
  PUSHUP: { name: 'Push-ups', joints: [[11, 13, 15], [12, 14, 16]], combine: 'min', top: 128, count: 120, full: 108, swing: 22, shallow: 'Lower your chest further', setup: 'Put the camera low, in front of you or to your side, with both arms in view.' },
};

const MIN_VISIBILITY = 0.5;
const MIN_REP_MS = 500;
const SMOOTHING_MS = 80; // by time, so slow and fast laptops behave the same
const RETURN_SHARE = 0.6; // how much of the way down you must come back up

export function angle(a, b, c) {
  const u = [a.x - b.x, a.y - b.y, (a.z || 0) - (b.z || 0)];
  const v = [c.x - b.x, c.y - b.y, (c.z || 0) - (b.z || 0)];
  const dot = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  const length = Math.hypot(...u) * Math.hypot(...v);
  return length ? (Math.acos(Math.max(-1, Math.min(1, dot / length))) * 180) / Math.PI : 180;
}

export class RepCounter {
  constructor(exercise) {
    this.id = exercise;
    this.rules = EXERCISES[exercise];
    this.reps = 0;
    this.fullReps = 0;
    this.smooth = null;
    this.lastAt = 0;
    this.peak = null;
    this.peakAt = 0;
    this.valley = null; // set while the limb is bent
    this.tip = this.rules.setup;
  }

  get formScore() {
    return this.reps ? Math.round((this.fullReps / this.reps) * 100) : 0;
  }

  /** Feed one video frame. Returns true when a rep was just completed. */
  update(landmarks, now) {
    const seen = this.rules.joints.filter((j) => j.every((i) => (landmarks?.[i]?.visibility ?? 0) >= MIN_VISIBILITY));
    if (!seen.length) {
      this.visible = false;
      this.tip = this.rules.setup;
      return false;
    }
    if (this.visible === false) {
      this.smooth = null;
      this.peak = null;
      this.valley = null;
    }
    this.visible = true;

    const { rules } = this;
    const angles = seen.map(([a, b, c]) => angle(landmarks[a], landmarks[b], landmarks[c]));
    const raw = rules.combine === 'min' ? Math.min(...angles) : angles.reduce((x, y) => x + y) / angles.length;
    const weight = 1 - Math.exp(-(now - this.lastAt) / SMOOTHING_MS);
    this.smooth = this.smooth == null ? raw : this.smooth + weight * (raw - this.smooth);
    this.lastAt = now;
    const value = this.smooth;

    if (this.valley == null) {
      if (this.peak == null || value >= this.peak) {
        if (value >= rules.top && !(this.peak >= rules.top) && !this.reps) this.tip = 'Ready. Start your set';
        this.peak = value;
        this.peakAt = now;
      } else if (this.peak < rules.top) {
        this.peak = value; // not straight enough yet to start a rep
      } else if (value <= rules.count && this.peak - value >= rules.swing) {
        this.valley = value;
      }
      return false;
    }

    this.valley = Math.min(this.valley, value);
    const back = Math.max(rules.swing, RETURN_SHARE * (this.peak - this.valley));
    if (value - this.valley < back) return false;

    const { valley } = this;
    const duration = now - this.peakAt;
    this.valley = null;
    this.peak = value;
    this.peakAt = now;
    if (duration < MIN_REP_MS) return false; // a tracking glitch, not a rep

    this.reps += 1;
    const full = valley <= rules.full;
    if (full) this.fullReps += 1;
    this.tip = full ? (this.id === 'PUSHUP' && this.hipsSag(landmarks) ? 'Keep your hips in line' : 'Good rep') : rules.shallow;
    return true;
  }

  hipsSag(l) {
    const side = [[11, 23, 27], [12, 24, 28]].find((j) => j.every((i) => (l[i]?.visibility ?? 0) >= MIN_VISIBILITY));
    return side ? angle(l[side[0]], l[side[1]], l[side[2]]) < 150 : false;
  }

  /** 0 when straight, 1 at full range. Drives the depth bar. */
  get depth() {
    if (this.smooth == null || !this.visible) return 0;
    return Math.max(0, Math.min(1, (this.rules.top - this.smooth) / (this.rules.top - this.rules.full)));
  }
}
