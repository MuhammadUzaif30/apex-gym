import React, { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import api from '../../api/client';
import { Skeleton, errorText } from './index';

export function PageHeader({ title, accent, text, children }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-slate-300">
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">{title} <span className="text-[#ff2d78]">{accent}</span></h1>
        {text && <p className="text-sm text-slate-600 mt-1 max-w-2xl">{text}</p>}
      </div>
      {children}
    </div>
  );
}

export const Card = ({ children, className = '' }) => (
  <div className={`bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm text-slate-900 ${className}`}>{children}</div>
);

/** Loads a GET endpoint and keeps the last good data while reloading. */
export function useApi(url) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const load = useCallback(() => {
    setError('');
    return api.get(url).then((r) => setData(r.data)).catch((e) => setError(errorText(e)));
  }, [url]);
  useEffect(() => { load(); }, [load]);
  return { data, error, load, setData };
}

/** Shows a skeleton, an error with a retry button, an empty message or the content. */
export function Loaded({ state, empty, children }) {
  if (state.error && !state.data) {
    return (
      <Card className="text-center !py-12">
        <AlertTriangle className="mx-auto text-red-500 mb-3" />
        <p className="font-semibold mb-4">{state.error}</p>
        <button type="button" onClick={state.load} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white font-bold text-sm"><RefreshCw size={15} /> Try again</button>
      </Card>
    );
  }
  if (!state.data) return <div className="space-y-4">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-24" />)}</div>;
  if (empty && !state.data.length) return <Card className="text-center !py-14 text-slate-600">{empty}</Card>;
  return children(state.data);
}

export const dateTime = (s) => new Date(s).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
