import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { Check, Copy, Flame, Maximize, Volume2, VolumeX, X } from 'lucide-react';
import api from '../../api/client';
import { toast } from '../../components/ui';
import { copyText, keepScreenOn, serverUrl } from '../../lib/native';

/** Reads the live stream with fetch, because EventSource cannot send the login token. */
async function readStream(signal, onEvent, onOpen) {
  const res = await fetch(`${serverUrl}/api/gate/stream`, { signal, headers: { Authorization: `Bearer ${localStorage.getItem('gym_auth_token')}` } });
  if (!res.ok) throw new Error(`Stream refused: ${res.status}`);
  onOpen();
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return;
    buffer += value;
    const messages = buffer.split('\n\n');
    buffer = messages.pop();
    for (const message of messages) {
      const name = message.match(/^event:(.*)$/m)?.[1].trim();
      const data = message.match(/^data:(.*)$/m)?.[1];
      if (name === 'gate' && data) onEvent(JSON.parse(data));
    }
  }
}

function beep(audio, allowed) {
  if (!audio) return;
  (allowed ? [660, 990] : [220]).forEach((hz, i) => {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    const at = audio.currentTime + i * 0.13;
    osc.frequency.value = hz;
    gain.gain.setValueAtTime(0.15, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + 0.3);
    osc.connect(gain).connect(audio.destination);
    osc.start(at);
    osc.stop(at + 0.3);
  });
}

export default function GateScreenPage() {
  const navigate = useNavigate();
  const [code, setCode] = useState(null);
  const [left, setLeft] = useState(0);
  const [online, setOnline] = useState(false);
  const [now, setNow] = useState(new Date());
  const [current, setCurrent] = useState(null);
  const [recent, setRecent] = useState([]);
  const [sound, setSound] = useState(false);
  const audio = useRef(null);

  useEffect(() => {
    keepScreenOn(true);
    return () => keepScreenOn(false);
  }, []);

  // Rotating code: ask for the next one when this one runs out
  useEffect(() => {
    let timer;
    let stopped = false;
    const next = () => api.get('/api/gate/code')
      .then(({ data }) => {
        if (stopped) return;
        setCode({ ...data, until: Date.now() + data.expiresInMs });
        timer = setTimeout(next, data.expiresInMs + 150);
      })
      .catch(() => {
        if (stopped) return;
        setCode(null); // never show a code that no longer works
        timer = setTimeout(next, 3000);
      });
    next();
    return () => { stopped = true; clearTimeout(timer); };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
      setLeft(code ? Math.max(0, code.until - Date.now()) : 0);
    }, 250);
    return () => clearInterval(timer);
  }, [code]);

  // Live check-ins, with automatic reconnect
  useEffect(() => {
    const abort = new AbortController();
    let retry;
    const connect = () => readStream(abort.signal, (event) => {
      const entry = { ...event, id: `${event.time}-${event.memberName}` };
      setCurrent(entry);
      setRecent((list) => [entry, ...list].slice(0, 6));
      beep(audio.current, event.allowed);
    }, () => setOnline(true))
      .catch(() => {})
      .finally(() => {
        if (abort.signal.aborted) return;
        setOnline(false);
        retry = setTimeout(connect, 2000);
      });
    connect();
    return () => { abort.abort(); clearTimeout(retry); };
  }, []);

  useEffect(() => {
    if (!current) return undefined;
    const timer = setTimeout(() => setCurrent(null), 7000);
    return () => clearTimeout(timer);
  }, [current]);

  const toggleSound = useCallback(() => {
    if (audio.current) { audio.current.close(); audio.current = null; setSound(false); return; }
    audio.current = new AudioContext();
    setSound(true);
  }, []);
  useEffect(() => () => { audio.current?.close(); }, []);

  const exit = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    navigate('/admin/dashboard');
  };
  const seconds = Math.ceil(left / 1000);
  const tool = 'w-11 h-11 grid place-items-center rounded-xl bg-white/10 hover:bg-white/20 transition';

  return (
    <div className="min-h-screen bg-[#0b0c0f] text-white flex flex-col p-5 sm:p-8 overflow-x-hidden">
      <header className="flex items-center justify-between gap-4">
        <p className="display text-4xl">Apex <span className="text-[#ff2d78]">Gym</span></p>
        <div className="flex items-center gap-2">
          <span className={`flex items-center gap-2 text-sm font-semibold mr-2 ${online ? 'text-emerald-400' : 'text-amber-400'}`}><span className={`w-2.5 h-2.5 rounded-full bg-current ${online ? 'animate-pulse' : ''}`} />{online ? 'Live' : 'Reconnecting'}</span>
          <button type="button" className={tool} onClick={toggleSound} aria-label={sound ? 'Turn sound off' : 'Turn sound on'}>{sound ? <Volume2 size={19} /> : <VolumeX size={19} />}</button>
          <button type="button" className={tool} onClick={() => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen())} aria-label="Full screen"><Maximize size={19} /></button>
          <button type="button" className={tool} onClick={exit} aria-label="Close gate screen"><X size={19} /></button>
        </div>
      </header>

      <main className="flex-1 grid lg:grid-cols-[1.3fr_1fr] gap-8 lg:gap-14 items-center py-8">
        <section aria-live="polite" className="min-h-[300px] grid items-center">
          {current ? (
            <div key={current.id} className="animate-pop">
              <div className={`w-28 h-28 sm:w-36 sm:h-36 rounded-full grid place-items-center mb-6 ${current.allowed ? 'bg-emerald-500 ring-burst' : 'bg-red-600'}`}>{current.allowed ? <Check size={76} strokeWidth={3} /> : <X size={76} strokeWidth={3} />}</div>
              <p className="text-2xl text-white/80">{current.allowed ? 'Welcome,' : 'Please see reception'}</p>
              <h1 className="display text-7xl sm:text-9xl leading-[0.85] break-words">{current.memberName}</h1>
              {current.allowed ? <p className="flex items-center gap-2 text-2xl font-bold mt-4"><Flame className="text-[#ff2d78]" size={30} /> {current.streak} day streak</p> : <p className="text-xl mt-4 text-red-200 max-w-xl">{current.reason}</p>}
            </div>
          ) : (
            <div>
              <h1 className="display text-7xl sm:text-9xl leading-[0.85]">Scan to<br />check in</h1>
              <p className="text-xl text-white/75 mt-5">{now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}, {now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</p>
              {recent.length > 0 && <ul className="mt-8 space-y-2 max-w-md">{recent.map((r) => <li key={r.id} className="flex items-center gap-3 text-lg"><span className={r.allowed ? 'text-emerald-400' : 'text-red-400'}>{r.allowed ? <Check size={20} /> : <X size={20} />}</span><span className="flex-1 truncate">{r.memberName}</span><time className="text-white/65">{new Date(r.time).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</time></li>)}</ul>}
            </div>
          )}
        </section>

        <section className="justify-self-center text-center w-full max-w-[400px]">
          <div className="bg-white p-6 rounded-3xl aspect-square grid place-items-center">
            {code ? <QRCodeSVG key={code.token} value={code.token} level="M" style={{ width: '100%', height: '100%' }} className="animate-fade-in" /> : <p className="text-slate-700 font-semibold">Getting a new code...</p>}
          </div>
          <div className="h-2 rounded-full bg-white/15 mt-5 overflow-hidden"><div className={`h-full rounded-full transition-[width] duration-300 ease-linear ${seconds <= 5 ? 'bg-amber-400' : 'bg-[#ff2d78]'}`} style={{ width: code ? `${(left / (code.windowSeconds * 1000)) * 100}%` : 0 }} /></div>
          <p className="mt-3 text-white/80">New code in <strong className="text-white">{seconds}s</strong>. Screenshots stop working.</p>
          <button type="button" disabled={!code} onClick={() => copyText(code.token).then(() => toast('Code copied. It works for a few seconds only.'), () => toast.error('Could not copy the code.'))} className="mt-3 inline-flex items-center gap-2 text-sm text-white/65 hover:text-white py-2"><Copy size={15} /> Copy code for typing in</button>
        </section>
      </main>
    </div>
  );
}
