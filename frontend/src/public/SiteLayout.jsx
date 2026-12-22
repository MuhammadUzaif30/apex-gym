import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Dumbbell, Heart, Menu, Minus, Plus, Search, ShoppingCart, User, X } from 'lucide-react';
import api from '../api/client';
import { errorText, toast } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { Button, Photo } from './bits';
import { MAX_QUANTITY, ShopProvider, money, useShop } from './cart';
import { GYM, PROGRAMS } from './content';

const NAV = [['/programs', 'Programs'], ['/trainers', 'Coaches'], ['/pricing', 'Pricing'], ['/shop', 'Shop'], ['/blog', 'Blog'], ['/contact', 'Contact']];

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="Apex Gym home">
      <span className="w-9 h-9 bg-[#ff2d78] grid place-items-center"><Dumbbell size={20} className="-rotate-45" /></span>
      <span className="display text-3xl leading-none translate-y-0.5">Apex <span className="text-[#ff2d78]">Gym</span></span>
    </Link>
  );
}

function Badge({ count }) {
  return count > 0 && (
    <span key={count} className="animate-pop absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#ff2d78] text-white text-[11px] font-bold grid place-items-center">{count}</span>
  );
}

function Header() {
  const { user, isAdmin } = useAuth();
  const { count, wishlist, setCartOpen } = useShop();
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const { pathname } = useLocation();
  useEffect(() => { setOpen(false); setSearching(false); }, [pathname]);

  const icon = 'relative w-11 h-11 grid place-items-center hover:text-[#ff2d78] transition-colors';
  const accountLink = user ? (isAdmin ? '/admin/dashboard' : '/member/home') : '/login';

  return (
    <header className="sticky top-0 z-40 bg-black/95 backdrop-blur text-white border-b border-white/10">
      <div className="max-w-7xl mx-auto px-5 lg:px-8 h-[72px] flex items-center justify-between gap-4">
        <Logo />
        <nav className="hidden lg:flex items-center gap-7" aria-label="Main">
          {NAV.map(([to, label]) => (
            <NavLink key={to} to={to} className={({ isActive }) => `nav-line text-sm font-semibold py-2 ${isActive ? 'text-[#ff2d78] nav-line-on' : 'hover:text-[#ff2d78]'} transition-colors`}>{label}</NavLink>
          ))}
        </nav>
        <div className="flex items-center">
          <button type="button" aria-label="Search products" aria-expanded={searching} onClick={() => setSearching((v) => !v)} className={`${icon} hidden sm:grid`}><Search size={19} /></button>
          <Link to="/wishlist" aria-label="Wishlist" className={`${icon} hidden sm:grid`}><Heart size={19} /><Badge count={wishlist.length} /></Link>
          <button type="button" aria-label={`Cart, ${count} items`} onClick={() => setCartOpen(true)} className={icon}><ShoppingCart size={19} /><Badge count={count} /></button>
          <Link to={accountLink} className="hidden sm:inline-flex items-center gap-2 ml-3 px-5 py-2.5 bg-[#ff2d78] text-xs font-bold uppercase tracking-widest hover:bg-white hover:text-black transition-colors">
            <User size={15} /> {user ? 'My account' : 'Log in'}
          </Link>
          <button type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen((v) => !v)} className={`${icon} lg:hidden`}>{open ? <X size={22} /> : <Menu size={22} />}</button>
        </div>
      </div>

      {searching && (
        <form
          className="animate-drop border-t border-white/10 bg-black"
          onSubmit={(e) => { e.preventDefault(); navigate(`/shop?q=${encodeURIComponent(query.trim())}`); setSearching(false); }}
        >
          <div className="max-w-7xl mx-auto px-5 lg:px-8 py-4 flex gap-3">
            <input autoFocus aria-label="Search products" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search the shop" className="flex-1 min-w-0 bg-white/10 px-4 py-3 text-white placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-[#ff2d78]" />
            <Button type="submit">Search</Button>
          </div>
        </form>
      )}

      {open && (
        <nav className="lg:hidden animate-drop border-t border-white/10 px-5 py-4 bg-black max-h-[calc(100vh-72px)] overflow-y-auto" aria-label="Mobile">
          {[...NAV, ['/wishlist', 'Wishlist'], ['/track-order', 'Track order'], ['/about', 'About']].map(([to, label]) => (
            <NavLink key={to} to={to} className={({ isActive }) => `block py-3 text-lg font-semibold border-b border-white/10 ${isActive ? 'text-[#ff2d78]' : ''}`}>{label}</NavLink>
          ))}
          <Button to={accountLink} className="w-full mt-5">{user ? 'My account' : 'Log in'}</Button>
        </nav>
      )}
    </header>
  );
}

function CartDrawer() {
  const { lines, total, setQuantity, cartOpen, setCartOpen } = useShop();
  const { pathname } = useLocation();
  useEffect(() => setCartOpen(false), [pathname]);
  useEffect(() => {
    if (!cartOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && setCartOpen(false);
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [cartOpen]);
  if (!cartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 animate-fade-in" onClick={() => setCartOpen(false)}>
      <aside role="dialog" aria-modal="true" aria-label="Cart" onClick={(e) => e.stopPropagation()} className="animate-slide-left absolute right-0 inset-y-0 w-full max-w-md bg-white text-black flex flex-col">
        <div className="flex items-center justify-between p-5 border-b border-black/10">
          <h2 className="display text-3xl">Your cart</h2>
          <button type="button" autoFocus aria-label="Close cart" onClick={() => setCartOpen(false)} className="w-11 h-11 grid place-items-center hover:text-[#ff2d78]"><X /></button>
        </div>
        {lines.length === 0 ? (
          <div className="flex-1 grid place-content-center text-center p-8">
            <ShoppingCart size={40} className="mx-auto text-slate-300 mb-4" />
            <p className="font-semibold mb-5">Your cart is empty.</p>
            <Button to="/shop" kind="dark" onClick={() => setCartOpen(false)}>Browse the shop</Button>
          </div>
        ) : (
          <>
            <ul className="flex-1 overflow-y-auto divide-y divide-black/10 px-5">
              {lines.map(({ product, quantity }) => (
                <li key={product.id} className="py-4 flex gap-4">
                  <Photo name={product.image} alt="" className="w-20 h-20 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between gap-2"><Link to={`/shop/${product.id}`} className="font-bold hover:text-[#ff2d78]">{product.name}</Link><span className="font-bold">{money(product.price * quantity)}</span></div>
                    <div className="flex items-center justify-between mt-2">
                      <Stepper value={quantity} name={product.name} onChange={(q) => setQuantity(product.id, q)} min={0} />
                      <button type="button" onClick={() => setQuantity(product.id, 0)} className="text-sm text-slate-600 underline hover:text-[#ff2d78] py-2">Remove</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="p-5 border-t border-black/10">
              <div className="flex justify-between font-extrabold text-xl mb-4"><span>Total</span><span>{money(total)}</span></div>
              <Button to="/checkout" className="w-full hover:!bg-black hover:!text-white">Checkout</Button>
              <p className="text-center text-xs text-slate-600 mt-3">Cash on delivery</p>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

export function Stepper({ value, onChange, name, min = 1 }) {
  const button = 'w-9 h-9 grid place-items-center hover:bg-black hover:text-white transition-colors disabled:opacity-30 disabled:pointer-events-none';
  return (
    <div className="inline-flex items-center border border-black/20">
      <button type="button" className={button} disabled={value <= min} aria-label={`Fewer ${name}`} onClick={() => onChange(value - 1)}><Minus size={14} /></button>
      <span className="w-9 text-center text-sm font-bold" aria-live="polite">{value}</span>
      <button type="button" className={button} disabled={value >= MAX_QUANTITY} aria-label={`More ${name}`} onClick={() => onChange(value + 1)}><Plus size={14} /></button>
    </div>
  );
}

function Footer() {
  const [email, setEmail] = useState('');
  const subscribe = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/contact', { type: 'NEWSLETTER', email });
      toast('Thanks! You are on the list.');
      setEmail('');
    } catch (err) {
      toast.error(errorText(err));
    }
  };
  const columns = [
    ['Programs', PROGRAMS.map((p) => [`/programs/${p.slug}`, p.name])],
    ['Gym', [['/about', 'About'], ['/trainers', 'Coaches'], ['/pricing', 'Pricing'], ['/blog', 'Blog'], ['/register-member', 'Join now']]],
    ['Help', [['/contact', 'Contact'], ['/faq', 'FAQ'], ['/track-order', 'Track order'], ['/shipping-returns', 'Shipping & returns'], ['/privacy', 'Privacy'], ['/terms', 'Terms']]],
  ];
  return (
    <footer className="bg-black text-white border-t border-white/10">
      <div className="max-w-7xl mx-auto px-5 lg:px-8 py-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="text-sm text-white/70 mt-5 leading-relaxed">{GYM.address}<br />{GYM.hours}</p>
          <form onSubmit={subscribe} className="flex mt-6 max-w-sm">
            <input type="email" required aria-label="Email for the newsletter" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email for training tips" className="flex-1 min-w-0 bg-white/10 px-4 py-3 text-sm placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-[#ff2d78]" />
            <button type="submit" className="px-5 bg-[#ff2d78] text-xs font-bold uppercase tracking-wider hover:bg-white hover:text-black transition-colors">Subscribe</button>
          </form>
        </div>
        {columns.map(([title, links]) => (
          <nav key={title} aria-label={title}>
            <h3 className="font-bold mb-4">{title}</h3>
            <ul className="space-y-1">
              {links.map(([to, label]) => <li key={to}><Link to={to} className="inline-block py-1 text-sm text-white/70 hover:text-[#ff2d78] hover:translate-x-1 transition">{label}</Link></li>)}
            </ul>
          </nav>
        ))}
      </div>
      <p className="border-t border-white/10 py-5 px-5 text-center text-xs text-white/60">Apex Gym. A student project. Photos from Unsplash.</p>
    </footer>
  );
}

export default function SiteLayout() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <ShopProvider>
      <div className="min-h-screen bg-white text-black flex flex-col">
        <Header />
        <main key={pathname} className="flex-1 animate-page"><Outlet /></main>
        <Footer />
        <CartDrawer />
      </div>
    </ShopProvider>
  );
}
