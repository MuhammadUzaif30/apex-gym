import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** True once the element has scrolled into view. */
export function useInView() {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!ref.current || seen) return undefined;
    if (!('IntersectionObserver' in window)) {
      setSeen(true);
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setSeen(true), {
      // Everything above the fold line counts, so nothing stays hidden after a fast scroll
      rootMargin: '100000px 0px -8% 0px',
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [seen]);
  return [ref, seen];
}

/** Fades content up when it scrolls into view. With reduced motion it is simply visible. */
export function Reveal({ children, delay = 0, className = '' }) {
  const [ref, seen] = useInView();
  return (
    <div ref={ref} className={`reveal ${seen ? 'reveal-in' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

/** Counts up to a number. Shows a dash while the number is still loading. */
export function CountUp({ value, prefix = '', suffix = '' }) {
  const [ref, seen] = useInView();
  const [shown, setShown] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    if (!seen || value == null) return undefined;
    if (reducedMotion()) {
      setShown(value);
      return undefined;
    }
    const start = from.current;
    const began = performance.now();
    let frame;
    const step = (now) => {
      const t = Math.min(1, (now - began) / 900);
      const next = start + (value - start) * (1 - (1 - t) ** 3);
      from.current = next;
      setShown(next);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    // Timers still run in a background tab, animation frames do not
    const settle = setTimeout(() => setShown(value), 1100);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(settle);
    };
  }, [seen, value]);
  return <span ref={ref}>{value == null ? '—' : `${prefix}${Math.round(shown).toLocaleString('en-US')}${suffix}`}</span>;
}

export function Skeleton({ className = '' }) {
  return <div className={`skeleton rounded-2xl ${className}`} />;
}

/* ---------- Toasts and confirm box, usable from anywhere ---------- */

let show = () => {};
let ask = () => Promise.resolve(false);

export const toast = (message) => show(message, false);
toast.error = (message) => show(message, true);
export const confirmDialog = (message, action = 'Confirm') => ask(message, action);

export const errorText = (err, fallback = 'Something went wrong. Please try again.') =>
  err?.response?.data?.error ||
  (!err?.response || err.response.status >= 500 ? "Can't reach the server. Please try again." : fallback);

export function UiHost() {
  const [toasts, setToasts] = useState([]);
  const [question, setQuestion] = useState(null);

  useEffect(() => {
    let id = 0;
    show = (message, isError) => {
      id += 1;
      const key = id;
      setToasts((list) => [...list.slice(-2), { key, message, isError }]);
      setTimeout(() => setToasts((list) => list.filter((t) => t.key !== key)), isError ? 6000 : 4000);
    };
    ask = (message, action) => new Promise((resolve) => setQuestion({ message, action, resolve }));
  }, []);

  const answer = (yes) => {
    question.resolve(yes);
    setQuestion(null);
  };

  useEffect(() => {
    if (!question) return undefined;
    const onKey = (e) => e.key === 'Escape' && answer(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [question]);

  return (
    <>
      <div className="fixed bottom-4 right-4 left-4 sm:left-auto z-[80] space-y-2 sm:w-96 pointer-events-none" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.key}
            className={`animate-toast flex items-start gap-3 p-4 rounded-2xl bg-[#14161b] text-white text-sm font-medium shadow-2xl border ${
              t.isError ? 'border-red-500/60' : 'border-emerald-500/60'
            }`}
          >
            {t.isError ? <AlertTriangle size={18} className="text-red-400 shrink-0 mt-0.5" /> : <CheckCircle2 size={18} className="text-emerald-400 shrink-0 mt-0.5" />}
            <span className="min-w-0 break-words">{t.message}</span>
          </div>
        ))}
      </div>

      {question && (
        <div className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in" onClick={() => answer(false)}>
          <div role="alertdialog" aria-modal="true" aria-label={question.message} onClick={(e) => e.stopPropagation()} className="animate-pop w-full max-w-sm bg-white text-slate-900 rounded-3xl p-6 shadow-2xl">
            <p className="font-semibold leading-relaxed">{question.message}</p>
            <div className="flex gap-3 mt-6">
              <button type="button" onClick={() => answer(false)} className="flex-1 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 font-bold text-sm transition">Cancel</button>
              <button type="button" autoFocus onClick={() => answer(true)} className="flex-1 py-3 rounded-xl bg-[#ff2d78] hover:bg-black text-white font-bold text-sm transition">{question.action}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
