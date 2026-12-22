import React from 'react';
import { Card, Loaded, PageHeader, dateTime, useApi } from '../../components/ui/page';

export function WhatsAppLogPage() {
  const state = useApi('/api/webhooks/notifications');
  return (
    <div className="space-y-6">
      <PageHeader title="WhatsApp" accent="Log" text="Messages are simulated in this project: they are written here instead of being sent to a phone." />
      <Loaded state={state} empty="No messages yet. Send a reminder from the dashboard, Insights or the Red List.">
        {(list) => list.map((n) => (
          <Card key={n.messageId}>
            <div className="flex flex-wrap justify-between gap-2 mb-3"><p className="font-bold">{n.phone}</p><p className="text-sm text-slate-600">{dateTime(n.sentAt)}</p></div>
            <p className="inline-block max-w-xl rounded-2xl rounded-tl-none bg-emerald-50 border border-emerald-200 p-4 whitespace-pre-wrap">{n.body}</p>
          </Card>
        ))}
      </Loaded>
    </div>
  );
}

const nice = (s) => (s || '').replaceAll('_', ' ').toLowerCase().replace(/^./, (c) => c.toUpperCase());

export function ActivityLogPage() {
  const state = useApi('/api/admin/admins/audit-logs');
  return (
    <div className="space-y-6">
      <PageHeader title="Activity" accent="Log" text="Who created, changed or removed admin accounts." />
      <Loaded state={state} empty="No admin changes yet. Add or edit an admin to see it recorded here.">
        {(list) => (
          <Card className="!p-0 overflow-x-auto">
            <table className="w-full text-sm text-left"><thead><tr className="border-b border-slate-200 text-slate-600"><th className="p-4">Action</th><th className="p-4">Account</th><th className="p-4">Done by</th><th className="p-4">When</th></tr></thead>
              <tbody>{list.map((l) => <tr key={l.id} className="border-b border-slate-100 last:border-0"><td className="p-4 font-bold">{nice(l.action)}</td><td className="p-4">{l.targetAdminEmail || '—'}</td><td className="p-4">{l.performedByEmail || 'System'}</td><td className="p-4 text-slate-600 whitespace-nowrap">{dateTime(l.performedAt)}</td></tr>)}</tbody></table>
          </Card>
        )}
      </Loaded>
    </div>
  );
}
