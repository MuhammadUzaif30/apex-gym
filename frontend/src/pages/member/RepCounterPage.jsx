import React, { useEffect, useRef, useState } from 'react';
import { Camera, Save, ShieldCheck, Square, Trophy } from 'lucide-react';
import api from '../../api/client';
import { errorText, toast } from '../../components/ui';
import { Card, Loaded, PageHeader, dateTime, useApi } from '../../components/ui/page';
import { cameraBlockedText, isApp, isEmulator, keepScreenOn } from '../../lib/native';
import { EXERCISES, RepCounter } from '../../lib/repCounter';

const BONES = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28]];
const JOINTS = [...new Set(BONES.flat())];
const SLOW_FRAME_MS = 60;
const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** The library, its engine and the model are served by this app, so it works offline. */
async function createDetector(delegate) {
  const { PoseLandmarker } = await import('../../vendor/mediapipe/vision_bundle.mjs');
  const files = { wasmLoaderPath: '/mediapipe/vision_wasm_internal.js', wasmBinaryPath: '/mediapipe/vision_wasm_internal.wasm' };
  return PoseLandmarker.createFromOptions(files, {
    baseOptions: { modelAssetPath: '/mediapipe/pose_landmarker_lite.task', delegate },
    runningMode: 'VIDEO',
    numPoses: 1,
  });
}

/** Uses the graphics card if it is fast enough, otherwise the processor. */
async function pickDetector(video) {
  if (isEmulator) return createDetector('CPU');
  let gpu;
  try {
    gpu = await createDetector('GPU');
    gpu.detectForVideo(video, performance.now()); // the first frame includes one-time setup
    const began = performance.now();
    for (let i = 0; i < 3; i += 1) gpu.detectForVideo(video, performance.now());
    if ((performance.now() - began) / 3 < SLOW_FRAME_MS) return gpu;
  } catch {
    // No usable graphics card
  }
  gpu?.close();
  return createDetector('CPU');
}

function cameraMessage(err) {
  if (!window.isSecureContext || !navigator.mediaDevices) return 'The camera only works on localhost or a secure (https) address.';
  if (err?.name === 'NotAllowedError') return cameraBlockedText;
  if (err?.name === 'NotFoundError') return 'No camera was found on this device.';
  if (err?.name === 'NotReadableError') return 'Another app is using the camera. Close it, then try again.';
  return 'The Rep Counter could not start. Please try again.';
}

function draw(canvas, video, points, good) {
  const { videoWidth: w, videoHeight: h } = video;
  if (canvas.width !== w) { canvas.width = w; canvas.height = h; }
  const g = canvas.getContext('2d');
  g.clearRect(0, 0, w, h);
  if (!points) return;
  const visible = (i) => points[i].visibility > 0.5;
  g.lineWidth = Math.max(3, w / 160);
  g.lineCap = 'round';
  g.strokeStyle = good ? '#34d399' : '#ff2d78';
  for (const [a, b] of BONES) {
    if (!visible(a) || !visible(b)) continue;
    g.beginPath();
    g.moveTo(points[a].x * w, points[a].y * h);
    g.lineTo(points[b].x * w, points[b].y * h);
    g.stroke();
  }
  g.fillStyle = '#fff';
  for (const i of JOINTS) {
    if (!visible(i)) continue;
    g.beginPath();
    g.arc(points[i].x * w, points[i].y * h, Math.max(4, w / 130), 0, Math.PI * 2);
    g.fill();
  }
}

export default function RepCounterPage() {
  const [exercise, setExercise] = useState('SQUAT');
  const [status, setStatus] = useState('idle'); // idle, loading, live, done
  const [error, setError] = useState('');
  const [view, setView] = useState({ reps: 0, form: 0, depth: 0, tip: '', seconds: 0 });
  const [saving, setSaving] = useState(false);
  const [badges, setBadges] = useState([]);
  const history = useApi('/api/fitness/workouts');
  const video = useRef(null);
  const canvas = useRef(null);
  const session = useRef(null);

  const release = () => {
    const s = session.current;
    if (!s) return;
    s.stopped = true;
    cancelAnimationFrame(s.frame);
    s.stream?.getTracks().forEach((t) => t.stop());
    s.detector?.close();
    session.current = null;
  };
  useEffect(() => release, []);
  useEffect(() => {
    keepScreenOn(status === 'live');
    return () => keepScreenOn(false);
  }, [status]);

  const start = async () => {
    release();
    const s = { stopped: false };
    session.current = s;
    setError('');
    setBadges([]);
    setView({ reps: 0, form: 0, depth: 0, tip: EXERCISES[exercise].setup, seconds: 0 });
    setStatus('loading');
    try {
      s.stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, ...(isApp && { facingMode: 'user' }) }, audio: false });
      if (s.stopped) { s.stream.getTracks().forEach((t) => t.stop()); return; } // left the page while waiting
      video.current.srcObject = s.stream;
      await video.current.play();
      const detector = await pickDetector(video.current);
      if (s.stopped) { detector.close(); return; }
      s.detector = detector;
    } catch (err) {
      if (s.stopped) return;
      release();
      setStatus('idle');
      setError(cameraMessage(err));
      return;
    }

    const counter = new RepCounter(exercise);
    const began = performance.now();
    let lastTime = -1;
    setStatus('live');
    const loop = () => {
      if (s.stopped) return;
      const v = video.current;
      if (v.currentTime !== lastTime && v.videoWidth) {
        lastTime = v.currentTime;
        const now = performance.now();
        const result = s.detector.detectForVideo(v, now);
        // Real-world coordinates give the same joint angle from any camera position
        counter.update(result.worldLandmarks[0], now);
        draw(canvas.current, v, result.landmarks[0], counter.depth >= 1);
        setView({ reps: counter.reps, form: counter.formScore, depth: counter.depth, tip: counter.tip, seconds: Math.max(1, Math.round((now - began) / 1000)) });
      }
      s.frame = requestAnimationFrame(loop);
    };
    loop();
  };

  const stop = () => {
    release();
    setStatus(view.reps ? 'done' : 'idle');
  };

  const save = async () => {
    setSaving(true);
    try {
      const { data } = await api.post('/api/fitness/workouts', { exercise, reps: Math.min(view.reps, 500), durationSeconds: Math.min(view.seconds, 7200), formScore: view.form });
      setBadges(data.newBadges);
      toast(`Saved: ${view.reps} ${EXERCISES[exercise].name.toLowerCase()}`);
      setStatus('idle');
      history.load();
    } catch (err) {
      toast.error(errorText(err));
    } finally {
      setSaving(false);
    }
  };

  const live = status === 'live';
  return (
    <div className="space-y-6">
      <PageHeader title="AI Rep" accent="Counter" text="Train in front of your webcam. The app finds your joints, counts each rep and checks your range of motion." />

      <div className="flex flex-wrap gap-2" role="group" aria-label="Exercise">
        {Object.entries(EXERCISES).map(([id, e]) => (
          <button key={id} type="button" aria-pressed={id === exercise} disabled={live || status === 'loading' || status === 'done'} onClick={() => setExercise(id)} className={`px-5 py-2.5 rounded-xl text-sm font-bold transition disabled:opacity-60 ${id === exercise ? 'bg-[#ff2d78] text-white' : 'bg-white border border-slate-300 text-slate-800 hover:border-slate-900'}`}>{e.name}</button>
        ))}
      </div>

      <div className="grid lg:grid-cols-[1.7fr_1fr] gap-5">
        <div className={`relative bg-black rounded-3xl overflow-hidden text-white ${isApp ? 'aspect-[3/4] landscape:aspect-[4/3]' : 'aspect-[4/3]'}`}>
          <div className={`absolute inset-0 -scale-x-100 ${live ? '' : 'invisible'}`}>
            <video ref={video} muted playsInline className="absolute inset-0 w-full h-full object-contain" />
            <canvas ref={canvas} className="absolute inset-0 w-full h-full object-contain" />
          </div>
          {live && (
            <>
              <div className="absolute left-5 bottom-5 right-20 text-lg sm:text-2xl font-black drop-shadow-[0_2px_6px_#000]" aria-live="polite">{view.tip}</div>
              <div className="absolute right-5 top-5 bottom-5 w-3 rounded-full bg-white/25 overflow-hidden" aria-hidden="true">
                <div className={`absolute bottom-0 inset-x-0 rounded-full ${view.depth >= 1 ? 'bg-emerald-400' : 'bg-[#ff2d78]'}`} style={{ height: `${view.depth * 100}%` }} />
              </div>
            </>
          )}
          {!live && (
            <div className="absolute inset-0 grid place-content-center justify-items-center text-center p-6">
              {status === 'loading' ? (
                <><div className="w-12 h-12 border-4 border-[#ff2d78] border-t-transparent rounded-full animate-spin mb-4" /><p className="font-semibold">Starting the camera and the pose model...</p></>
              ) : status === 'done' ? (
                <>
                  <p className="text-7xl font-black animate-pop">{view.reps}</p>
                  <p className="text-lg mb-6">{EXERCISES[exercise].name.toLowerCase()} in {clock(view.seconds)}, {view.form}% full range</p>
                  <div className="flex flex-wrap justify-center gap-3">
                    <button type="button" disabled={saving} onClick={save} className="px-6 py-3 rounded-xl bg-[#ff2d78] hover:bg-white hover:text-black font-bold flex items-center gap-2 transition disabled:opacity-50"><Save size={17} /> {saving ? 'Saving...' : 'Save workout'}</button>
                    <button type="button" onClick={() => setStatus('idle')} className="px-6 py-3 rounded-xl border border-white/40 font-bold hover:bg-white/10">Discard</button>
                  </div>
                </>
              ) : (
                <>
                  <Camera size={44} className="text-[#ff2d78] mb-4" />
                  <p className="font-semibold mb-5 max-w-sm">{EXERCISES[exercise].setup}</p>
                  {error && <p role="alert" className="mb-5 px-4 py-3 rounded-xl bg-red-500/20 border border-red-400/50 max-w-sm text-sm">{error}</p>}
                  <button type="button" onClick={start} className="px-8 py-3.5 rounded-xl bg-[#ff2d78] hover:bg-white hover:text-black font-bold transition">Start camera</button>
                </>
              )}
            </div>
          )}
        </div>

        <div className="space-y-5">
          <Card className="text-center">
            <p className="text-sm font-semibold text-slate-600">Reps</p>
            <p key={view.reps} className="text-8xl font-black leading-none my-2 animate-pop">{view.reps}</p>
            <div className="grid grid-cols-2 mt-5 pt-4 border-t border-slate-200">
              <div><p className="text-2xl font-black">{view.reps ? `${view.form}%` : '—'}</p><p className="text-xs text-slate-600">Full range</p></div>
              <div><p className="text-2xl font-black">{clock(view.seconds)}</p><p className="text-xs text-slate-600">Time</p></div>
            </div>
            {live && <button type="button" onClick={stop} className="mt-5 w-full py-3 rounded-xl bg-slate-900 hover:bg-[#ff2d78] text-white font-bold flex items-center justify-center gap-2 transition"><Square size={15} className="fill-white" /> Finish set</button>}
          </Card>
          {badges.map((b) => (
            <Card key={b.id} className="animate-pop !bg-[#1c1e23] !text-white flex items-center gap-4"><Trophy className="text-[#ff2d78] shrink-0" size={32} /><div><p className="text-sm text-white/75">Badge unlocked</p><p className="font-black text-lg">{b.name}</p></div></Card>
          ))}
          <p className="flex gap-2 text-sm text-slate-600"><ShieldCheck size={18} className="text-emerald-600 shrink-0" /> Video is processed in this browser and never uploaded.</p>
        </div>
      </div>

      <h2 className="text-lg font-black text-slate-900 pt-2">Saved workouts</h2>
      <Loaded state={history} empty="Your saved sets will appear here.">
        {(list) => (
          <Card className="overflow-x-auto !p-0">
            <table className="w-full text-sm text-left">
              <thead><tr className="border-b border-slate-200 text-slate-600"><th className="p-4">Exercise</th><th className="p-4">Reps</th><th className="p-4">Full range</th><th className="p-4">Time</th><th className="p-4">Date</th></tr></thead>
              <tbody>{list.slice(0, 15).map((w) => <tr key={w.id} className="border-b border-slate-100 last:border-0"><td className="p-4 font-bold">{EXERCISES[w.exercise]?.name}</td><td className="p-4">{w.reps}</td><td className="p-4">{w.formScore}%</td><td className="p-4">{clock(w.durationSeconds)}</td><td className="p-4 text-slate-600 whitespace-nowrap">{dateTime(w.createdAt)}</td></tr>)}</tbody>
            </table>
          </Card>
        )}
      </Loaded>
    </div>
  );
}
