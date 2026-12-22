import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Heart, ShoppingCart } from 'lucide-react';
import { getImage } from '../landing/images';
import { Reveal } from '../components/ui';
import { money, useShop } from './cart';

export function Photo({ name, alt = '', className = '', eager = false }) {
  return <img src={getImage(name)} alt={alt} loading={eager ? 'eager' : 'lazy'} className={`object-cover ${className}`} />;
}

const STYLES = {
  pink: 'bg-[#ff2d78] text-white hover:bg-white hover:text-black',
  dark: 'bg-black text-white hover:bg-[#ff2d78]',
  outline: 'border border-white/60 text-white hover:bg-white hover:text-black',
  outlineDark: 'border border-black text-black hover:bg-black hover:text-white',
};

export function Button({ to, children, kind = 'pink', className = '', ...rest }) {
  const css = `group inline-flex items-center justify-center gap-2 px-7 py-3.5 text-xs font-bold uppercase tracking-widest transition-colors duration-300 disabled:opacity-50 disabled:pointer-events-none ${STYLES[kind]} ${className}`;
  return to ? <Link to={to} className={css} {...rest}>{children}</Link> : <button type="button" className={css} {...rest}>{children}</button>;
}

export function Heading({ kicker, children, dark = false, link, linkText }) {
  return (
    <Reveal className="flex flex-wrap items-end justify-between gap-4 mb-10">
      <div>
        <p className={`${dark ? 'text-[#ff2d78]' : 'text-[#d6145c]'} text-xs font-bold uppercase tracking-[0.25em] mb-2`}>{kicker}</p>
        <h2 className={`display text-5xl sm:text-6xl ${dark ? 'text-white' : 'text-black'}`}>{children}</h2>
      </div>
      {link && (
        <Link to={link} className={`group inline-flex items-center gap-2 text-sm font-bold ${dark ? 'text-white' : 'text-black'} hover:text-[#ff2d78] transition-colors`}>
          {linkText} <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
        </Link>
      )}
    </Reveal>
  );
}

/** Photo banner at the top of every inner page. */
export function PageHero({ image, title, text }) {
  return (
    <section className="relative overflow-hidden bg-black text-white">
      <Photo name={image} eager className="absolute inset-0 w-full h-full opacity-40 hero-zoom" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/80 to-transparent" />
      <div className="relative max-w-7xl mx-auto px-5 lg:px-8 py-20 sm:py-28">
        <h1 className="display text-6xl sm:text-8xl rise">{title}</h1>
        {text && <p className="max-w-xl mt-3 text-white/80 leading-relaxed rise" style={{ animationDelay: '120ms' }}>{text}</p>}
      </div>
    </section>
  );
}

export function ProductCard({ product, delay = 0 }) {
  const { add, wishlist, toggleWish } = useShop();
  const wished = wishlist.includes(product.id);
  return (
    <Reveal delay={delay} className="group bg-white text-black border border-black/10 hover:shadow-2xl transition-shadow">
      <div className="relative overflow-hidden aspect-square bg-slate-100">
        <Link to={`/shop/${product.id}`} aria-label={product.name}>
          <Photo name={product.image} alt={product.name} className="w-full h-full transition-transform duration-700 group-hover:scale-110" />
        </Link>
        {product.oldPrice && <span className="absolute top-3 left-3 bg-[#ff2d78] text-white text-[11px] font-bold px-2.5 py-1">SALE</span>}
        <button
          type="button"
          onClick={() => toggleWish(product.id)}
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          aria-pressed={wished}
          className="absolute top-3 right-3 w-10 h-10 bg-white grid place-items-center shadow hover:text-[#ff2d78] transition-colors"
        >
          <Heart key={wished} size={17} className={wished ? 'fill-[#ff2d78] text-[#ff2d78] animate-pop' : ''} />
        </button>
      </div>
      <div className="p-4">
        <p className="text-xs text-slate-500">{product.category}</p>
        <Link to={`/shop/${product.id}`} className="font-bold hover:text-[#ff2d78] transition-colors">{product.name}</Link>
        <div className="flex items-center justify-between mt-3">
          <p>
            <span className="font-extrabold text-lg">{money(product.price)}</span>
            {product.oldPrice && <span className="ml-2 text-sm text-slate-500 line-through">{money(product.oldPrice)}</span>}
          </p>
          <button
            type="button"
            disabled={product.stock < 1}
            onClick={() => add(product.id)}
            aria-label={`Add ${product.name} to cart`}
            className="w-11 h-11 grid place-items-center bg-black text-white hover:bg-[#ff2d78] active:scale-90 transition disabled:opacity-30"
          >
            <ShoppingCart size={17} />
          </button>
        </div>
      </div>
    </Reveal>
  );
}

export const inputClass =
  'w-full border border-black/20 bg-white text-black px-4 py-3 text-sm placeholder:text-slate-500 focus:outline-none focus:border-[#ff2d78] focus:ring-2 focus:ring-[#ff2d78]/20';

export function Field({ label, children }) {
  return (
    <label className="block">
      <span className="block text-sm font-semibold mb-1.5">{label}</span>
      {children}
    </label>
  );
}
