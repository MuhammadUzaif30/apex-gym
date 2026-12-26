import React from 'react';
import { Printer } from 'lucide-react';
import { printPage } from '../lib/native';

/** Printable payment receipt, used by staff and members. Print styles are in index.css. */
export default function Receipt({ payment, onClose }) {
  if (!payment) return null;
  const rows = [
    ['Receipt No', payment.receiptId],
    ['Member', payment.memberName],
    ['Description', payment.planName || 'Membership Renewal'],
    ['Payment Mode', payment.paymentMode],
    ['Transaction Ref', payment.transactionRef],
    ['Payment Date', new Date(payment.paymentDate).toLocaleString()],
  ];
  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Payment receipt" onClick={(e) => e.stopPropagation()} className="print-area bg-white text-slate-900 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl">
        <div className="text-center pb-5 border-b border-dashed border-slate-300">
          <h2 className="text-2xl font-black">APEX GYM</h2>
          <p className="text-xs text-slate-600">100 Olympic Way</p>
        </div>
        <dl className="py-5 space-y-2.5 text-sm">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4"><dt className="text-slate-600">{k}</dt><dd className="font-semibold text-right break-all">{v || '—'}</dd></div>
          ))}
          <div className="flex justify-between items-center pt-4 border-t border-dashed border-slate-300"><dt className="font-bold">Amount Paid</dt><dd className="font-black text-2xl">${(payment.amount || 0).toFixed(2)}</dd></div>
        </dl>
        <div className="flex gap-3 no-print">
          <button type="button" onClick={onClose} className="flex-1 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 font-bold text-sm transition">Close</button>
          <button type="button" onClick={printPage} className="flex-1 py-3 rounded-xl bg-[#ff2d78] hover:bg-black text-white font-bold text-sm transition flex items-center justify-center gap-2"><Printer size={16} /> Print</button>
        </div>
      </div>
    </div>
  );
}
