import React from 'react';
import api from '../../api/client';
import { confirmDialog, errorText, toast } from '../../components/ui';
import { Card, Loaded, PageHeader, dateTime, useApi } from '../../components/ui/page';

const NEXT = { Placed: 'Packed', Packed: 'Shipped', Shipped: 'Delivered' };
const COLORS = { Placed: 'bg-amber-100 text-amber-800', Packed: 'bg-sky-100 text-sky-800', Shipped: 'bg-violet-100 text-violet-800', Delivered: 'bg-emerald-100 text-emerald-800', Cancelled: 'bg-slate-200 text-slate-700' };

export default function ShopOrdersPage() {
  const state = useApi('/api/shop/orders');
  const update = async (order, status) => {
    if (status === 'Cancelled' && !(await confirmDialog(`Cancel order ${order.code}? The items go back into stock.`, 'Cancel order'))) return;
    try {
      await api.patch(`/api/shop/orders/${order.id}/status`, { status });
      toast(`${order.code} is now ${status.toLowerCase()}.`);
    } catch (err) {
      toast.error(errorText(err));
    }
    state.load();
  };
  return (
    <div className="space-y-6">
      <PageHeader title="Shop" accent="Orders" text="Cash-on-delivery orders from the website. Customers see each status change on the tracking page." />
      <Loaded state={state} empty="No orders yet. Orders from the public shop appear here.">
        {(orders) => orders.map((o) => (
          <Card key={o.id} className="grid md:grid-cols-[1.2fr_1.2fr_auto] gap-5">
            <div>
              <p className="flex items-center gap-3"><strong className="font-mono">{o.code}</strong><span className={`px-3 py-1 rounded-full text-xs font-bold ${COLORS[o.status]}`}>{o.status}</span></p>
              <p className="font-bold mt-2">{o.name}</p><p className="text-sm text-slate-600">{o.phone}<br />{o.address}</p><p className="text-sm text-slate-500 mt-1">{dateTime(o.createdAt)}</p>
            </div>
            <ul className="text-sm space-y-1">{o.items.map((l) => <li key={l.productId} className="flex justify-between gap-3"><span>{l.quantity} x {l.name}</span><span>${(l.price * l.quantity).toFixed(2)}</span></li>)}<li className="flex justify-between font-black text-base pt-2 border-t border-slate-200"><span>To collect</span><span>${o.total.toFixed(2)}</span></li></ul>
            {NEXT[o.status] && (
              <div className="flex md:flex-col gap-2 md:w-40">
                <button type="button" onClick={() => update(o, NEXT[o.status])} className="flex-1 md:flex-none py-2.5 px-4 rounded-xl bg-[#ff2d78] hover:bg-black text-white text-sm font-bold transition">Mark {NEXT[o.status].toLowerCase()}</button>
                <button type="button" onClick={() => update(o, 'Cancelled')} className="flex-1 md:flex-none py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-red-100 hover:text-red-700 text-sm font-bold transition">Cancel</button>
              </div>
            )}
          </Card>
        ))}
      </Loaded>
    </div>
  );
}
