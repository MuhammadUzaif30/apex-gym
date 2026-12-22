import React, { useState } from 'react';
import { Check } from 'lucide-react';
import api from '../../api/client';
import { errorText, toast } from '../../components/ui';
import { Card, Loaded, PageHeader, dateTime, useApi } from '../../components/ui/page';

export default function MessagesPage() {
  const state = useApi('/api/contact');
  const [tab, setTab] = useState('CONTACT');
  const done = async (m) => {
    try {
      await api.patch(`/api/contact/${m.id}/handled`);
      state.load();
    } catch (err) {
      toast.error(errorText(err));
    }
  };
  const count = (type) => (state.data || []).filter((m) => m.type === type && (type === 'NEWSLETTER' || !m.handled)).length;
  return (
    <div className="space-y-6">
      <PageHeader title="Website" accent="Messages" text="Contact form messages and newsletter sign-ups from the public site." />
      <div className="flex gap-2">
        {[['CONTACT', 'Open messages'], ['NEWSLETTER', 'Newsletter']].map(([id, label]) => <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)} className={`px-5 py-2.5 rounded-xl text-sm font-bold transition ${tab === id ? 'bg-slate-900 text-white' : 'bg-white border border-slate-300 text-slate-800'}`}>{label} ({count(id)})</button>)}
      </div>
      <Loaded state={state}>
        {(all) => {
          const list = all.filter((m) => m.type === tab);
          if (!list.length) return <Card className="text-center !py-14 text-slate-600">{tab === 'CONTACT' ? 'No messages yet.' : 'No sign-ups yet.'}</Card>;
          if (tab === 'NEWSLETTER') return <Card className="!p-0 divide-y divide-slate-200">{list.map((m) => <div key={m.id} className="flex flex-wrap justify-between gap-2 p-4"><span className="font-semibold break-all">{m.email}</span><span className="text-sm text-slate-600">{dateTime(m.createdAt)}</span></div>)}</Card>;
          return list.map((m) => (
            <Card key={m.id} className={m.handled ? 'opacity-70' : ''}>
              <div className="flex flex-wrap justify-between gap-3">
                <div className="min-w-0"><p className="font-bold">{m.name}</p><a href={`mailto:${encodeURIComponent(m.email)}`} className="text-sm text-slate-600 underline break-all hover:text-[#ff2d78]">{m.email}</a></div>
                <span className="text-sm text-slate-600">{dateTime(m.createdAt)}</span>
              </div>
              <p className="my-4 whitespace-pre-wrap break-words">{m.message}</p>
              {m.handled ? <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700"><Check size={16} /> Handled</span> : <button type="button" onClick={() => done(m)} className="px-4 py-2.5 rounded-xl bg-[#ff2d78] hover:bg-black text-white text-sm font-bold transition">Mark handled</button>}
            </Card>
          ));
        }}
      </Loaded>
    </div>
  );
}
