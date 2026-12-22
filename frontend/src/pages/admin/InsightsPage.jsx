import React, { useState } from 'react';
import { ChevronDown, Send, Table2 } from 'lucide-react';
import api from '../../api/client';
import { CountUp, errorText, toast } from '../../components/ui';
import { Card, Loaded, PageHeader, useApi } from '../../components/ui/page';

const PINK = '#ff2d78';
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const HOURS = Array.from({ length: 17 }, (_, i) => i + 6); // 6:00 to 22:00
const month = (key, style = 'short') => new Date(`${key}-01T00:00`).toLocaleDateString('en-GB', { month: style });
const day = (key) => new Date(`${key}T00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const hour = (h) => `${h}:00`;

/** Card with a title, a chart, and the same numbers as a table. */
function ChartCard({ title, text, head, rows, children, className = '' }) {
  const [table, setTable] = useState(false);
  return (
    <Card className={className}>
      <div className="flex justify-between items-start gap-3 mb-5">
        <div><h2 className="font-black text-lg">{title}</h2><p className="text-sm text-slate-600">{text}</p></div>
        <button type="button" aria-pressed={table} onClick={() => setTable(!table)} className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold bg-slate-100 hover:bg-slate-200"><Table2 size={14} /> {table ? 'Chart' : 'Table'}</button>
      </div>
      {table ? (
        <div className="max-h-72 overflow-auto"><table className="w-full text-sm text-left"><thead><tr>{head.map((h) => <th key={h} className="p-2 border-b border-slate-300">{h}</th>)}</tr></thead><tbody>{rows.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i} className="p-2 border-b border-slate-100">{c}</td>)}</tr>)}</tbody></table></div>
      ) : children}
    </Card>
  );
}

function Tip({ value, label }) {
  return <span className="pointer-events-none absolute z-10 bottom-full mb-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-slate-900 text-white text-xs px-2.5 py-1.5 opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity"><strong className="text-sm">{value}</strong> {label}</span>;
}

function Bars({ data }) {
  const max = Math.max(1, ...data.map(([, v]) => v));
  return (
    <div className="h-60 flex items-end gap-3 border-b border-slate-300" role="group" aria-label="Revenue by month">
      {data.map(([key, v]) => (
        <div key={key} tabIndex={0} aria-label={`${month(key, 'long')}: $${v}`} className="group relative flex-1 h-full flex flex-col justify-end items-center rounded-t-lg focus:outline-none focus-visible:ring-2 ring-slate-900">
          <span className="text-sm font-bold mb-1.5">${v.toLocaleString('en-US')}</span>
          <div className="grow-y w-full max-w-[44px] rounded-t bg-[#ff2d78] group-hover:brightness-110" style={{ height: `${(v / max) * 80}%` }} />
          <span className="absolute top-full mt-2 text-xs text-slate-600">{month(key)}</span>
        </div>
      ))}
    </div>
  );
}

function VisitsLine({ data }) {
  const [at, setAt] = useState(null);
  const max = Math.max(4, ...data.map(([, v]) => v));
  const top = Math.ceil(max / 2) * 2;
  const x = (i) => (i / (data.length - 1)) * 100;
  const y = (v) => 100 - (v / top) * 100;
  const line = data.map(([, v], i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join('');
  const move = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    setAt(Math.max(0, Math.min(data.length - 1, Math.round(((e.clientX - box.left) / box.width) * (data.length - 1)))));
  };
  const key = (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (step) setAt((i) => Math.max(0, Math.min(data.length - 1, (i ?? data.length - 1) + step)));
  };
  return (
    <div className="pl-7 pb-6 relative">
      <div className="relative h-52 focus:outline-none focus-visible:ring-2 ring-slate-900" tabIndex={0} role="group" aria-label="Visits per day. Use the arrow keys to read each day." onPointerMove={move} onPointerLeave={() => setAt(null)} onKeyDown={key} onBlur={() => setAt(null)}>
        {[0, top / 2, top].map((v) => <div key={v} className="absolute inset-x-0 border-t border-slate-200" style={{ top: `${y(v)}%` }}><span className="absolute right-full mr-2 -translate-y-1/2 text-xs text-slate-600">{v}</span></div>)}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full overflow-visible" aria-hidden="true">
          <path d={`${line}L100,100L0,100Z`} fill={PINK} opacity="0.1" />
          <path d={line} fill="none" stroke={PINK} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" pathLength="1" className="draw-line" />
        </svg>
        {at != null && (
          <>
            <div className="absolute inset-y-0 w-px bg-slate-500" style={{ left: `${x(at)}%` }} />
            <div className="absolute w-3 h-3 -ml-1.5 -mt-1.5 rounded-full border-2 border-white bg-[#ff2d78]" style={{ left: `${x(at)}%`, top: `${y(data[at][1])}%` }} />
            <div aria-live="polite" className={`absolute top-0 whitespace-nowrap rounded-lg bg-slate-900 text-white text-xs px-2.5 py-1.5 ${at > data.length / 2 ? '-translate-x-full -ml-2' : 'ml-2'}`} style={{ left: `${x(at)}%` }}><strong className="text-sm">{data[at][1]}</strong> visits, {day(data[at][0])}</div>
          </>
        )}
      </div>
      <div className="absolute left-7 right-0 bottom-0 flex justify-between text-xs text-slate-600">{[0, 10, 20, 29].map((i) => <span key={i}>{day(data[i][0])}</span>)}</div>
    </div>
  );
}

function Heatmap({ grid }) {
  const max = Math.max(1, ...grid.flat());
  return (
    <div className="overflow-x-auto pt-9 -mt-9">
      <div className="min-w-[560px] grid gap-0.5" style={{ gridTemplateColumns: `36px repeat(${HOURS.length}, 1fr)` }}>
        {DAYS.map((d, r) => (
          <React.Fragment key={d}>
            <span className="text-xs text-slate-600 self-center">{d}</span>
            {HOURS.map((h) => {
              const v = grid[r][h];
              return <div key={h} tabIndex={0} aria-label={`${d} ${hour(h)}: ${v} visits`} className="group relative h-8 rounded bg-slate-100 focus:outline-none hover:ring-2 focus:ring-2 ring-slate-900"><div className="absolute inset-0 rounded bg-[#ff2d78]" style={{ opacity: v ? 0.15 + 0.85 * (v / max) : 0 }} /><Tip value={v} label={`visits, ${d} ${hour(h)}`} /></div>;
            })}
          </React.Fragment>
        ))}
        <span />{HOURS.map((h) => <span key={h} className="text-[11px] text-slate-600 text-center pt-1">{h % 2 ? '' : h}</span>)}
      </div>
      <div className="flex items-center gap-2 mt-3 text-xs text-slate-600">Quiet <span className="w-28 h-2.5 rounded" style={{ background: `linear-gradient(90deg, #f1f5f9, ${PINK})` }} /> Busy, up to {max} visits</div>
    </div>
  );
}

const LEVEL = { High: 'bg-red-100 text-red-800', Medium: 'bg-amber-100 text-amber-800', Low: 'bg-emerald-100 text-emerald-800' };

export default function InsightsPage() {
  const state = useApi('/api/insights');
  const [all, setAll] = useState(false);
  const [sent, setSent] = useState([]);

  const remind = async (r) => {
    try {
      await api.post(`/api/insights/expiry-reminder/${r.memberId}`);
      setSent((s) => [...s, r.memberId]);
      toast(`Reminder for ${r.memberName} written to the WhatsApp log (simulated).`);
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Smart" accent="Insights" text="What is happening in the gym, and who needs a call this week." />
      <Loaded state={state}>
        {(d) => {
          const revenue = Object.entries(d.revenueByMonth);
          const visits = Object.entries(d.visitsByDay);
          const hours = HOURS.map((h) => [h, d.heatmap.reduce((n, row) => n + row[h], 0)]);
          const busiest = hours.reduce((a, b) => (b[1] > a[1] ? b : a));
          const high = d.risks.filter((r) => r.level === 'High').length;
          const total = visits.reduce((n, [, v]) => n + v, 0);
          const shown = all ? d.risks : d.risks.slice(0, 6);
          return (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  ['Revenue this month', <CountUp key="r" value={revenue.at(-1)[1]} prefix="$" />, `$${revenue.at(-2)[1]} in ${month(revenue.at(-2)[0], 'long')}`],
                  ['Visits in 30 days', <CountUp key="v" value={total} />, `${(total / 30).toFixed(1)} a day on average`],
                  ['Busiest hour', busiest[1] ? hour(busiest[0]) : '—', `${busiest[1]} visits in 8 weeks`],
                  ['High risk of leaving', <CountUp key="h" value={high} />, `of ${d.risks.length} members`],
                ].map(([label, value, note]) => <Card key={label} className="!p-5"><p className="text-sm font-semibold text-slate-600">{label}</p><p className="text-3xl font-black my-1">{value}</p><p className="text-xs text-slate-600">{note}</p></Card>)}
              </div>

              <Card>
                <h2 className="font-black text-lg">Risk of leaving</h2>
                <p className="text-sm text-slate-600 mb-4">Scored from 0 to 100. Every point has a reason you can read.</p>
                <ul className="divide-y divide-slate-200">
                  {shown.map((r) => (
                    <li key={r.memberId} className="py-3.5 grid sm:grid-cols-[180px_170px_1fr_auto] gap-x-5 gap-y-2 items-center">
                      <div><p className="font-bold">{r.memberName}</p><p className="text-xs text-slate-600">{r.memberCode}</p></div>
                      <div className="flex items-center gap-3"><span className="text-2xl font-black w-10">{r.score}</span><span className={`px-2.5 py-1 rounded-full text-xs font-bold ${LEVEL[r.level]}`}>{r.level}</span></div>
                      <p className="text-sm text-slate-700">{r.reasons.join('. ') || 'Training regularly'}</p>
                      {r.reasons.some((x) => x.startsWith('Membership')) ? <button type="button" disabled={sent.includes(r.memberId)} onClick={() => remind(r)} className="justify-self-start inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-[#ff2d78] text-white text-sm font-bold transition disabled:opacity-50"><Send size={14} /> {sent.includes(r.memberId) ? 'Sent' : 'Remind'}</button> : <span />}
                    </li>
                  ))}
                </ul>
                {d.risks.length > 6 && <button type="button" onClick={() => setAll(!all)} className="mt-3 text-sm font-bold hover:text-[#ff2d78]">{all ? 'Show fewer' : `Show all ${d.risks.length}`}</button>}
                <details className="group mt-4 pt-4 border-t border-slate-200 text-sm">
                  <summary className="cursor-pointer list-none font-bold flex items-center gap-2">How the score works <ChevronDown size={16} className="group-open:rotate-180 transition-transform" /></summary>
                  <p className="text-slate-700 mt-2 max-w-3xl leading-relaxed">This is a fixed points formula, not a trained AI model. Absence gives 2.5 points a day, up to 40. A drop in visits against the two weeks before gives up to 25. A membership that has expired or ends within 7 days gives 20, or 10 within 14 days. A pending payment gives 10, and no streak gives 5. From 60 the risk is high, from 35 it is medium.</p>
                </details>
              </Card>

              <div className="grid xl:grid-cols-2 gap-6">
                <ChartCard title="Revenue" text="Paid memberships, last 6 months" head={['Month', 'Revenue']} rows={revenue.map(([k, v]) => [month(k, 'long'), `$${v.toFixed(2)}`])} className="!pb-12"><Bars data={revenue} /></ChartCard>
                <ChartCard title="Visits per day" text="Last 30 days" head={['Day', 'Visits']} rows={visits.map(([k, v]) => [day(k), v])}><VisitsLine data={visits} /></ChartCard>
              </div>
              <ChartCard title="Busiest hours" text="Visits by weekday and hour, last 8 weeks" head={['Hour', ...DAYS]} rows={HOURS.map((h) => [hour(h), ...d.heatmap.map((row) => row[h])])}><Heatmap grid={d.heatmap} /></ChartCard>
            </>
          );
        }}
      </Loaded>
    </div>
  );
}
