import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Check, ChevronDown, Clock, Mail, MapPin, Phone } from 'lucide-react';
import api from '../api/client';
import { Reveal, errorText } from '../components/ui';
import { Button, Field, PageHero, Photo, inputClass } from './bits';
import { FAQS, GYM, LEGAL, POSTS, PROGRAMS, TRAINERS } from './content';
import { PostCards } from './HomePage';
import { PlanCards, usePlans } from './PlanCards';

const wrap = 'max-w-7xl mx-auto px-5 lg:px-8 py-16 sm:py-20';

export function ProgramsPage() {
  return (
    <>
      <PageHero image="workout" title="Programs" text="Five ways to train. Every membership includes all of them." />
      <div className={`${wrap} space-y-16`}>
        {PROGRAMS.map((p, i) => (
          <Reveal key={p.slug} className="grid md:grid-cols-2 gap-8 items-center">
            <Link to={`/programs/${p.slug}`} className={`overflow-hidden aspect-[16/10] ${i % 2 ? 'md:order-2' : ''}`}><Photo name={p.image} alt={p.name} className="w-full h-full hover:scale-105 transition-transform duration-700" /></Link>
            <div>
              <h2 className="display text-5xl">{p.name}</h2>
              <p className="my-4 text-slate-700 leading-relaxed">{p.intro}</p>
              <Button to={`/programs/${p.slug}`} kind="outlineDark">See the week</Button>
            </div>
          </Reveal>
        ))}
      </div>
    </>
  );
}

export function ProgramPage() {
  const { slug } = useParams();
  const p = PROGRAMS.find((x) => x.slug === slug);
  if (!p) return <NotFoundPage />;
  return (
    <>
      <PageHero image={p.image} title={p.name} text={p.tagline} />
      <div className={`${wrap} grid lg:grid-cols-2 gap-12`}>
        <Reveal>
          <p className="text-xl leading-relaxed">{p.intro}</p>
          <ul className="space-y-3 my-7">{p.points.map((x) => <li key={x} className="flex gap-3"><Check className="text-[#ff2d78] shrink-0" size={21} />{x}</li>)}</ul>
          <Button to="/register-member" kind="dark">Join Apex</Button>
        </Reveal>
        <Reveal delay={100}>
          <h2 className="font-bold text-lg mb-2">A typical week</h2>
          <table className="w-full text-left"><tbody>{p.week.map(([day, what]) => <tr key={day} className="border-b border-black/15"><th scope="row" className="py-4 pr-4 font-bold">{day}</th><td className="py-4 text-slate-700">{what}</td></tr>)}</tbody></table>
        </Reveal>
      </div>
      <nav aria-label="Other programs" className="bg-slate-100"><div className="max-w-7xl mx-auto px-5 lg:px-8 py-10 flex flex-wrap gap-3">{PROGRAMS.filter((x) => x !== p).map((x) => <Link key={x.slug} to={`/programs/${x.slug}`} className="px-5 py-3 bg-white font-semibold hover:bg-black hover:text-white transition-colors">{x.name}</Link>)}</div></nav>
    </>
  );
}

export function TrainersPage() {
  return (
    <>
      <PageHero image="join" title="Coaches" text="Good coaching is mostly paying attention. Meet the people who do it." />
      <div className={`${wrap} grid sm:grid-cols-2 lg:grid-cols-4 gap-6`}>
        {TRAINERS.map((t, i) => (
          <Reveal key={t.name} delay={i * 80}>
            <div className="overflow-hidden aspect-[3/4]"><Photo name={t.image} alt={t.name} className="w-full h-full object-top hover:scale-105 transition-transform duration-700" /></div>
            <h2 className="font-bold text-xl mt-4">{t.name}</h2>
            <p className="text-sm font-semibold">{t.role}. <span className="font-normal text-slate-600">{t.detail}</span></p>
            <p className="mt-2 text-slate-700">{t.bio}</p>
          </Reveal>
        ))}
      </div>
      <div className="bg-black text-white"><div className="max-w-7xl mx-auto px-5 lg:px-8 py-14 flex flex-wrap gap-6 justify-between items-center"><p className="text-xl font-semibold">Members can book personal training from their account.</p><Button to="/pricing">See plans</Button></div></div>
    </>
  );
}

export function PricingPage() {
  const plans = usePlans();
  return (
    <>
      <PageHero image="gym" title="Pricing" text="Every plan includes all programs and the member app. Register online, then pay at the desk." />
      <div className={wrap}><PlanCards plans={plans} /><p className="mt-8 text-slate-700">Questions about pausing or paying? <Link to="/faq" className="font-bold underline hover:text-[#ff2d78]">Read the FAQ</Link></p></div>
    </>
  );
}

export function AboutPage() {
  return (
    <>
      <PageHero image="gym-2" title="About Apex" text="Most gyms lose people quietly. We built one that notices." />
      <div className={`${wrap} grid lg:grid-cols-2 gap-12 items-center`}>
        <Reveal className="space-y-5 text-lg leading-relaxed text-slate-800">
          <p>A membership is easy to buy and easy to forget. Members miss a week, then a month, and nobody calls.</p>
          <p>Apex joins the gym floor with software. Check-ins, streaks and workouts are recorded, and when someone stops coming, a coach sees it and gets in touch.</p>
          <p>The aim is simple: more people still training a year from now.</p>
          <Button to="/programs" kind="dark">See the programs</Button>
        </Reveal>
        <Reveal delay={100}><Photo name="exercise" alt="Member lifting a kettlebell" className="w-full aspect-[4/3]" /></Reveal>
      </div>
    </>
  );
}

export function BlogPage() {
  return (<><PageHero image="post-3" title="Blog" text="Short, practical reads on training and habits." /><div className={wrap}><PostCards /></div></>);
}

export function PostPage() {
  const { slug } = useParams();
  const post = POSTS.find((p) => p.slug === slug);
  if (!post) return <NotFoundPage />;
  const next = POSTS[(POSTS.indexOf(post) + 1) % POSTS.length];
  return (
    <>
      <PageHero image={post.image} title={post.title} text={post.summary} />
      <article className="max-w-2xl mx-auto px-5 py-16">
        <p className="text-slate-600 mb-8">{post.minutes} min read</p>
        {post.body.map(([title, text]) => <section key={title} className="mb-9"><h2 className="font-bold text-2xl mb-2">{title}</h2><p className="text-lg leading-relaxed text-slate-800">{text}</p></section>)}
        <Link to={`/blog/${next.slug}`} className="group flex items-center justify-between gap-4 border-t border-black/20 pt-6 font-bold text-lg hover:text-[#ff2d78]"><span><span className="block text-sm font-normal text-slate-600">Next article</span>{next.title}</span><ArrowRight className="group-hover:translate-x-1 transition-transform" /></Link>
      </article>
    </>
  );
}

export function ContactPage() {
  const empty = { name: '', email: '', message: '' };
  const [form, setForm] = useState(empty);
  const [state, setState] = useState({});
  const change = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setState({ busy: true });
    try {
      await api.post('/api/contact', { type: 'CONTACT', ...form });
      setForm(empty);
      setState({ sent: true });
    } catch (err) {
      setState({ error: errorText(err) });
    }
  };
  return (
    <>
      <PageHero image="cardio" title="Contact" text="Ask us anything. Staff read every message." />
      <div className={`${wrap} grid lg:grid-cols-[1.3fr_1fr] gap-12`}>
        {state.sent ? (
          <div className="p-8 bg-slate-100 self-start" role="status"><Check size={42} className="text-[#ff2d78] animate-pop" /><h2 className="display text-5xl">Message sent</h2><p className="mb-6">It is now in the staff inbox.</p><Button kind="dark" onClick={() => setState({})}>Send another</Button></div>
        ) : (
          <form onSubmit={submit} className="space-y-5">
            <Field label="Name"><input required minLength={2} maxLength={80} autoComplete="name" value={form.name} onChange={change('name')} className={inputClass} /></Field>
            <Field label="Email"><input required type="email" maxLength={120} autoComplete="email" value={form.email} onChange={change('email')} className={inputClass} /></Field>
            <Field label="Message"><textarea required minLength={5} maxLength={2000} rows={6} value={form.message} onChange={change('message')} className={inputClass} /></Field>
            {state.error && <p role="alert" className="p-4 bg-red-50 text-red-700 font-semibold">{state.error}</p>}
            <Button type="submit" kind="dark" disabled={state.busy}>{state.busy ? 'Sending...' : 'Send message'}</Button>
          </form>
        )}
        <address className="not-italic space-y-6">
          {[[MapPin, 'Address', GYM.address], [Clock, 'Opening hours', GYM.hours], [Mail, 'Email', GYM.email], [Phone, 'Phone', GYM.phone]].map(([Icon, label, value]) => (
            <div key={label} className="flex gap-4"><Icon className="text-[#ff2d78] shrink-0" /><div><p className="font-bold">{label}</p><p className="text-slate-700">{value}</p></div></div>
          ))}
        </address>
      </div>
    </>
  );
}

export function FaqPage() {
  return (
    <>
      <PageHero image="gym" title="FAQ" />
      <div className="max-w-3xl mx-auto px-5 py-16">
        {FAQS.map(([q, a]) => (
          <details key={q} className="group border-b border-black/15">
            <summary className="flex justify-between gap-4 py-5 font-bold text-lg cursor-pointer list-none hover:text-[#ff2d78]">{q}<ChevronDown className="shrink-0 transition-transform group-open:rotate-180" /></summary>
            <p className="pb-6 text-slate-700 leading-relaxed animate-page">{a}</p>
          </details>
        ))}
        <p className="mt-10">Something else? <Link to="/contact" className="font-bold underline hover:text-[#ff2d78]">Send us a message</Link></p>
      </div>
    </>
  );
}

export function LegalPage({ page }) {
  const { title, sections } = LEGAL[page];
  return (
    <div className="max-w-2xl mx-auto px-5 py-16">
      <h1 className="display text-6xl mb-8">{title}</h1>
      {sections.map(([h, text]) => <section key={h} className="mb-8"><h2 className="font-bold text-xl mb-1.5">{h}</h2><p className="leading-relaxed text-slate-800">{text}</p></section>)}
    </div>
  );
}

export function NotFoundPage() {
  return (
    <section className="relative bg-black text-white min-h-[75vh] grid place-items-center text-center overflow-hidden">
      <Photo name="motivation" className="absolute inset-0 w-full h-full opacity-30" />
      <div className="relative px-5"><p className="display text-[9rem] sm:text-[14rem] leading-none text-[#ff2d78] rise">404</p><h1 className="text-xl font-semibold mb-7">This page skipped its workout. It is not here.</h1><Button to="/">Back to home</Button></div>
    </section>
  );
}
