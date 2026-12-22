import React, { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Check, Heart, PackageCheck, PackageX } from 'lucide-react';
import api from '../api/client';
import { Skeleton, errorText } from '../components/ui';
import { Button, Field, PageHero, Photo, ProductCard, inputClass } from './bits';
import { money, useShop } from './cart';
import { Stepper } from './SiteLayout';

const wrap = 'max-w-7xl mx-auto px-5 lg:px-8 py-14';

function ShopState({ children }) {
  const { products, failed, loadProducts } = useShop();
  if (failed) {
    return (
      <div className="py-20 text-center">
        <p className="mb-5 font-semibold">The shop could not be loaded.</p>
        <Button kind="dark" onClick={loadProducts}>Try again</Button>
      </div>
    );
  }
  if (!products) return <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-80" />)}</div>;
  return children;
}

export function ShopPage() {
  const { products } = useShop();
  const [params, setParams] = useSearchParams();
  const query = params.get('q') || '';
  const category = params.get('category') || 'All';
  const sort = params.get('sort') || 'featured';
  const set = (key, value, empty) => setParams((p) => {
    const next = new URLSearchParams(p);
    if (value === empty) next.delete(key); else next.set(key, value);
    return next;
  }, { replace: true });

  const categories = ['All', ...new Set((products || []).map((p) => p.category))];
  const text = query.trim().toLowerCase();
  const shown = (products || [])
    .filter((p) => (category === 'All' || p.category === category) && `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(text))
    .sort((a, b) => ({ low: a.price - b.price, high: b.price - a.price, name: a.name.localeCompare(b.name) }[sort] || 0));

  return (
    <>
      <PageHero image="gym" title="Shop" text="Gear and supplements we use ourselves. Pay in cash when your order arrives." />
      <div className={wrap}>
        <div className="flex flex-wrap items-center gap-3 mb-8">
          <input aria-label="Search products" value={query} onChange={(e) => set('q', e.target.value, '')} placeholder="Search products" className={`${inputClass} sm:!w-64`} />
          <div className="flex flex-wrap gap-2 flex-1" role="group" aria-label="Category">
            {categories.map((c) => (
              <button key={c} type="button" aria-pressed={c === category} onClick={() => set('category', c, 'All')} className={`px-4 py-2.5 text-sm font-semibold border transition-colors ${c === category ? 'bg-black text-white border-black' : 'border-black/20 hover:border-black'}`}>{c}</button>
            ))}
          </div>
          <select aria-label="Sort products" value={sort} onChange={(e) => set('sort', e.target.value, 'featured')} className={`${inputClass} sm:!w-52`}>
            <option value="featured">Featured</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
            <option value="name">Name</option>
          </select>
        </div>
        <ShopState>
          {shown.length ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{shown.map((p, i) => <ProductCard key={p.id} product={p} delay={(i % 4) * 60} />)}</div>
          ) : (
            <div className="py-20 text-center">
              <p className="font-semibold mb-5">No products match your search.</p>
              <Button kind="dark" onClick={() => setParams({})}>Show everything</Button>
            </div>
          )}
        </ShopState>
      </div>
    </>
  );
}

export function ProductPage() {
  const { id } = useParams();
  const { products, add, wishlist, toggleWish } = useShop();
  const [quantity, setQuantity] = useState(1);
  const product = products?.find((p) => p.id === id);
  const related = (products || []).filter((p) => p.id !== id).sort((a, b) => (b.category === product?.category) - (a.category === product?.category)).slice(0, 4);
  return (
    <div className={wrap}>
      <ShopState>
        {!product ? (
          <div className="py-20 text-center"><p className="font-semibold mb-5">This product does not exist.</p><Button to="/shop" kind="dark">Back to the shop</Button></div>
        ) : (
          <>
            <Link to="/shop" className="text-sm font-semibold hover:text-[#ff2d78]">Shop</Link> <span className="text-sm text-slate-500">/ {product.name}</span>
            <div className="grid md:grid-cols-2 gap-10 mt-5">
              <div className="overflow-hidden bg-slate-100 aspect-square"><Photo name={product.image} alt={product.name} eager className="w-full h-full hover:scale-110 transition-transform duration-700" /></div>
              <div className="self-center">
                <p className="text-slate-600">{product.category}</p>
                <h1 className="display text-6xl">{product.name}</h1>
                <p className="text-3xl font-extrabold mt-2">{money(product.price)} {product.oldPrice && <span className="text-lg font-normal text-slate-500 line-through">{money(product.oldPrice)}</span>}</p>
                <p className="my-5 text-slate-700 leading-relaxed">{product.description}</p>
                <ul className="space-y-2 mb-7">{product.features.map((f) => <li key={f} className="flex gap-2.5"><Check size={19} className="text-[#ff2d78] mt-0.5" />{f}</li>)}</ul>
                <div className="flex flex-wrap gap-3 items-center">
                  <Stepper value={quantity} onChange={setQuantity} name={product.name} />
                  <Button kind="dark" disabled={product.stock < 1} onClick={() => add(product.id, quantity)}>{product.stock < 1 ? 'Sold out' : 'Add to cart'}</Button>
                  <button type="button" aria-pressed={wishlist.includes(id)} aria-label="Wishlist" onClick={() => toggleWish(id)} className="w-12 h-12 grid place-items-center border border-black/20 hover:border-[#ff2d78]"><Heart size={19} className={wishlist.includes(id) ? 'fill-[#ff2d78] text-[#ff2d78]' : ''} /></button>
                </div>
                <p className="text-sm text-slate-600 mt-4">{product.stock > 0 && (product.stock <= 5 ? `Only ${product.stock} left` : 'In stock')}</p>
              </div>
            </div>
            <h2 className="display text-4xl mt-20 mb-6">You may also like</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{related.map((p) => <ProductCard key={p.id} product={p} />)}</div>
          </>
        )}
      </ShopState>
    </div>
  );
}

export function WishlistPage() {
  const { products, wishlist } = useShop();
  const items = (products || []).filter((p) => wishlist.includes(p.id));
  return (
    <div className={`${wrap} min-h-[60vh]`}>
      <h1 className="display text-6xl mb-8">Wishlist</h1>
      <ShopState>
        {items.length ? <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{items.map((p) => <ProductCard key={p.id} product={p} />)}</div> : (
          <div className="py-16 text-center bg-slate-100"><Heart size={38} className="mx-auto text-slate-400 mb-4" /><p className="font-semibold mb-5">Tap the heart on a product to save it here.</p><Button to="/shop" kind="dark">Browse the shop</Button></div>
        )}
      </ShopState>
    </div>
  );
}

const STEPS = ['Placed', 'Packed', 'Shipped', 'Delivered'];

function OrderView({ order }) {
  const step = STEPS.indexOf(order.status);
  return (
    <div className="border border-black/15 p-6 text-left">
      <div className="flex flex-wrap justify-between gap-2">
        <p>Order <strong className="font-mono text-lg">{order.code}</strong></p>
        <p className="text-slate-600">{new Date(order.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
      </div>
      {step < 0 ? <p className="my-6 p-4 bg-red-50 text-red-700 font-semibold flex gap-2"><PackageX size={20} /> This order was cancelled.</p> : (
        <ol className="grid grid-cols-4 my-7">
          {STEPS.map((s, i) => (
            <li key={s} aria-current={i === step ? 'step' : undefined} className="relative text-center text-xs sm:text-sm">
              {i > 0 && <span className={`absolute top-4 right-1/2 w-full h-0.5 ${i <= step ? 'bg-[#ff2d78]' : 'bg-slate-200'}`} />}
              <span className={`relative mx-auto mb-2 w-8 h-8 rounded-full grid place-items-center ${i <= step ? 'bg-[#ff2d78] text-white' : 'bg-slate-200 text-slate-600'}`}>{i <= step ? <Check size={16} /> : i + 1}</span>
              <span className={i <= step ? 'font-bold' : 'text-slate-600'}>{s}</span>
            </li>
          ))}
        </ol>
      )}
      <ul className="divide-y divide-black/10">{order.items.map((l) => <li key={l.productId} className="flex justify-between py-2.5"><span>{l.quantity} x {l.name}</span><span>{money(l.price * l.quantity)}</span></li>)}</ul>
      <p className="flex justify-between font-extrabold text-lg pt-3 border-t border-black/20"><span>Pay on delivery</span><span>{money(order.total)}</span></p>
    </div>
  );
}

export function CheckoutPage() {
  const { lines, total, clear, loadProducts } = useShop();
  const [form, setForm] = useState({ name: '', phone: '', address: '' });
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const change = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { data } = await api.post('/api/shop/orders', { ...form, items: lines.map((l) => ({ productId: l.product.id, quantity: l.quantity })) });
      setOrder(data);
      clear();
      loadProducts();
      window.scrollTo(0, 0);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  if (order) {
    return (
      <div className="max-w-2xl mx-auto px-5 py-16 text-center">
        <PackageCheck size={64} className="mx-auto text-[#ff2d78] animate-pop mb-4" />
        <h1 className="display text-6xl">Thanks, {order.firstName}</h1>
        <p className="mb-8 text-slate-700">Your order is placed. Keep the code: you need it with your phone number to track the order.</p>
        <OrderView order={order} />
        <div className="flex justify-center gap-3 mt-8"><Button to="/track-order" kind="dark">Track order</Button><Button to="/shop" kind="outlineDark">Keep shopping</Button></div>
      </div>
    );
  }
  return (
    <div className={`${wrap} min-h-[60vh]`}>
      <h1 className="display text-6xl mb-8">Checkout</h1>
      <ShopState>
        {lines.length === 0 ? <div className="py-16 text-center bg-slate-100"><p className="font-semibold mb-5">Your cart is empty.</p><Button to="/shop" kind="dark">Browse the shop</Button></div> : (
          <div className="grid lg:grid-cols-[1.4fr_1fr] gap-10">
            <form onSubmit={submit} className="space-y-5">
              <Field label="Full name"><input required minLength={2} maxLength={80} autoComplete="name" value={form.name} onChange={change('name')} className={inputClass} /></Field>
              <Field label="Phone number"><input required type="tel" maxLength={25} autoComplete="tel" value={form.phone} onChange={change('phone')} className={inputClass} /></Field>
              <Field label="Delivery address"><textarea required minLength={8} maxLength={300} rows={3} autoComplete="street-address" value={form.address} onChange={change('address')} className={inputClass} /></Field>
              <p className="p-4 bg-slate-100 text-sm"><strong>Cash on delivery.</strong> You pay {money(total)} when the order arrives. We never ask for card details.</p>
              {error && <p role="alert" className="p-4 bg-red-50 text-red-700 font-semibold">{error}</p>}
              <Button type="submit" kind="dark" disabled={busy} className="w-full sm:w-auto">{busy ? 'Placing order...' : 'Place order'}</Button>
            </form>
            <aside className="border border-black/15 p-6 h-fit">
              <h2 className="font-bold text-lg mb-3">Your order</h2>
              <ul className="divide-y divide-black/10">{lines.map(({ product: p, quantity }) => (
                <li key={p.id} className="flex items-center gap-3 py-3"><Photo name={p.image} className="w-14 h-14" /><span className="flex-1">{quantity} x {p.name}</span><span className="font-semibold">{money(p.price * quantity)}</span></li>
              ))}</ul>
              <p className="flex justify-between font-extrabold text-lg pt-4 border-t border-black/20"><span>Total</span><span>{money(total)}</span></p>
            </aside>
          </div>
        )}
      </ShopState>
    </div>
  );
}

export function TrackOrderPage() {
  const [form, setForm] = useState({ code: '', phone: '' });
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setOrder(null);
    try {
      setOrder((await api.post('/api/shop/orders/track', form)).data);
    } catch (err) {
      setError(errorText(err));
    }
  };
  return (
    <div className="max-w-2xl mx-auto px-5 py-14 min-h-[60vh]">
      <h1 className="display text-6xl mb-2">Track order</h1>
      <p className="mb-7 text-slate-700">Enter the code from your order and the phone number you used.</p>
      <form onSubmit={submit} className="grid sm:grid-cols-[1fr_1fr_auto] gap-3 items-end mb-8">
        <Field label="Order code"><input required placeholder="APX-XXXXXX" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className={`${inputClass} uppercase placeholder:normal-case`} /></Field>
        <Field label="Phone number"><input required type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputClass} /></Field>
        <Button type="submit" kind="dark">Track</Button>
      </form>
      {error && <p role="alert" className="p-4 bg-red-50 text-red-700 font-semibold">{error}</p>}
      {order && <OrderView order={order} />}
    </div>
  );
}
