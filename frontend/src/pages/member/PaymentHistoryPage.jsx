import React, { useState } from 'react';
import { ReceiptText } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Receipt from '../../components/Receipt';
import { Card, Loaded, PageHeader, useApi } from '../../components/ui/page';

const COLORS = { Paid: 'bg-emerald-100 text-emerald-800', Pending: 'bg-amber-100 text-amber-800' };

export default function PaymentHistoryPage() {
  const { user } = useAuth();
  const state = useApi(`/api/payments/member/${user.memberId}`);
  const [receipt, setReceipt] = useState(null);
  return (
    <div className="space-y-6">
      <PageHeader title="Payment" accent="History" text="Every payment on your account, with receipts you can print." />
      <Loaded state={state} empty="You have no payments yet.">
        {(list) => (
          <Card className="!p-0 divide-y divide-slate-200">
            {list.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4 sm:px-6">
                <div className="flex-1 min-w-[180px]"><p className="font-bold">{p.planName || 'Membership'}</p><p className="text-sm text-slate-600">{new Date(p.paymentDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}, {p.paymentMode?.toLowerCase()}</p></div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${COLORS[p.status] || 'bg-slate-200 text-slate-800'}`}>{p.status}</span>
                <span className="font-black text-lg w-24 text-right">${(p.amount || 0).toFixed(2)}</span>
                {p.status === 'Paid' && p.receiptId ? <button type="button" onClick={() => setReceipt(p)} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-[#ff2d78] text-white text-sm font-bold transition"><ReceiptText size={16} /> Receipt</button> : <span className="w-[108px] hidden sm:block" />}
              </div>
            ))}
          </Card>
        )}
      </Loaded>
      <Receipt payment={receipt} onClose={() => setReceipt(null)} />
    </div>
  );
}
