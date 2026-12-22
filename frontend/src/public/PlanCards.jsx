import React, { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import api from '../api/client';
import { Reveal, Skeleton } from '../components/ui';
import { Button } from './bits';

export function usePlans() {
  const [state, setState] = useState({ data: null, failed: false });
  useEffect(() => {
    api.get('/api/plans/public')
      .then((r) => setState({ data: r.data, failed: false }))
      .catch(() => setState({ data: null, failed: true }));
  }, []);
  return state;
}

/** Plans come live from the backend, so edits by staff show here. */
export function PlanCards({ plans }) {
  if (plans.failed) return <p className="p-6 bg-slate-100">Plans could not be loaded. Please refresh the page, or ask at reception.</p>;
  if (!plans.data) return <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">{[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-96" />)}</div>;
  const perMonth = (p) => p.effectivePrice / p.durationMonths;
  const best = plans.data.length > 1 ? plans.data.reduce((a, b) => (perMonth(b) < perMonth(a) ? b : a)).id : null;
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {plans.data.map((p, i) => {
        const dark = p.id === best;
        return (
          <Reveal key={p.id} delay={i * 80} className="h-full">
            <div className={`h-full flex flex-col p-7 border transition duration-300 hover:-translate-y-1.5 hover:shadow-2xl ${dark ? 'bg-black text-white border-black' : 'bg-white text-black border-black/15'}`}>
              <h3 className="font-bold text-lg">{p.name}</h3>
              <p className="display text-6xl mt-3">${p.effectivePrice}</p>
              <p className={`text-sm ${dark ? 'text-white/75' : 'text-slate-600'}`}>
                {p.durationMonths > 1 ? `${p.durationMonths} months, $${perMonth(p).toFixed(0)} a month` : 'For one month'}
                {dark && <span className="block text-[#ff2d78] font-bold">Lowest monthly price</span>}
              </p>
              <ul className="space-y-2.5 my-6 text-sm flex-1">
                {(p.benefits || []).map((b) => <li key={b} className="flex gap-2.5"><Check size={17} className="text-[#ff2d78] shrink-0 mt-0.5" />{b}</li>)}
              </ul>
              <Button to={`/register-member?plan=${p.id}`} kind={dark ? 'pink' : 'outlineDark'}>Choose plan</Button>
            </div>
          </Reveal>
        );
      })}
    </div>
  );
}
