import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BarChart3, Camera, Check, RotateCcw, ScanLine, Trophy } from 'lucide-react';
import api from '../api/client';
import { getImage } from '../landing/images';
import { CountUp, Reveal, Skeleton } from '../components/ui';
import { Button, Heading, Photo, ProductCard } from './bits';
import { useShop } from './cart';
import { POSTS, PROGRAMS, TRAINERS } from './content';
import { PlanCards, usePlans } from './PlanCards';

function Hero() {
  const [stats, setStats] = useState(null);
  useEffect(() => {
    const load = () => api.get('/api/public/stats').then((r) => setStats(r.data)).catch(() => {});
    load();
    const timer = setInterval(load, 15000);
    return () => clearInterval(timer);
  }, []);
  const strip = [['Check-ins today', stats?.checkInsToday], ['Active members', stats?.activeMembers], ['Visits recorded', stats?.totalVisits], ['Reps counted by camera', stats?.repsCounted]];
  return (
    <section className="relative bg-black text-white overflow-hidden min-h-[calc(100svh-72px)] flex flex-col">
      <Photo name="gym-2" eager className="absolute inset-0 w-full h-full hero-zoom opacity-60" />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/30" />
      <div className="relative flex-1 flex items-center max-w-7xl w-full mx-auto px-5 lg:px-8 py-16">
        <div>
          <h1 className="display text-[clamp(4.2rem,14vw,11rem)] leading-[0.8]">
            {['Show up.', 'We count', 'the rest.'].map((line, i) => (
              <span key={line} className="block overflow-hidden pt-[0.08em]">
                <span className={`block line-up ${i === 2 ? 'text-[#ff2d78]' : ''}`} style={{ animationDelay: `${i * 130}ms` }}>{line}</span>
              </span>
            ))}
          </h1>
          <p className="max-w-lg mt-6 text-lg text-white/85 leading-relaxed rise" style={{ animationDelay: '450ms' }}>
            A gym with an app that checks you in, counts your reps through the camera, and notices when you go missing.
          </p>
          <div className="flex flex-wrap gap-3 mt-8 rise" style={{ animationDelay: '580ms' }}>
            <Button to="/register-member">Join Apex <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" /></Button>
            <Button kind="outline" onClick={() => document.getElementById('app').scrollIntoView({ behavior: 'smooth' })}>See the app</Button>
          </div>
        </div>
      </div>
      <dl className="relative border-t border-white/20 bg-black/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-5 lg:px-8 grid grid-cols-2 lg:grid-cols-4">
          {strip.map(([label, value]) => (
            <div key={label} className="py-5 pr-4 flex flex-col-reverse">
              <dt className="text-xs sm:text-sm text-white/75">{label}</dt>
              <dd className="display text-4xl sm:text-5xl"><CountUp value={value} /></dd>
            </div>
          ))}
        </div>
      </dl>
    </section>
  );
}

function Marquee() {
  const names = PROGRAMS.map((p) => p.name);
  return (
    <div className="bg-[#ff2d78] text-white overflow-hidden py-3" aria-hidden="true">
      <div className="marquee flex w-max">
        {[0, 1].map((half) => (
          <div key={half} className="flex shrink-0">
            {[...names, ...names].map((n, i) => <span key={i} className="display text-3xl px-6 flex items-center gap-12">{n}<span className="w-2 h-2 bg-white rotate-45" /></span>)}
          </div>
        ))}
      </div>
    </div>
  );
}

function Programs() {
  return (
    <section className="max-w-7xl mx-auto px-5 lg:px-8 py-20 sm:py-28">
      <Heading kicker="Programs" link="/programs" linkText="All programs">Pick your training</Heading>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        {PROGRAMS.map((p, i) => (
          <Reveal key={p.slug} delay={i * 70} className={i < 2 ? 'lg:col-span-3' : 'lg:col-span-2'}>
            <Link to={`/programs/${p.slug}`} className="group relative block overflow-hidden h-72 lg:h-80 text-white">
              <Photo name={p.image} alt="" className="absolute inset-0 w-full h-full transition-transform duration-700 group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
              <div className="absolute bottom-0 p-6">
                <h3 className="display text-4xl">{p.name}</h3>
                <p className="text-sm text-white/85 flex items-center gap-2">{p.tagline} <ArrowRight size={15} className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition" /></p>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

const FEATURES = [
  { id: 'reps', icon: Camera, image: 'app-reps', name: 'AI Rep Counter', text: 'Stand in front of your webcam and train. The app tracks your joints, counts full reps and tells you when to go deeper. The video never leaves your laptop.' },
  { id: 'gate', icon: ScanLine, image: 'app-gate', name: 'Live gate', text: 'The gate code changes every 30 seconds, so a screenshot sent to a friend is useless. Scan it, and your welcome appears on the reception screen at once.' },
  { id: 'insights', icon: BarChart3, image: 'app-insights', name: 'Smart Insights', text: 'Staff see the busiest hours, revenue and which members are drifting away, with the reasons written next to every score.' },
  { id: 'badges', icon: Trophy, image: 'app-achievements', name: 'Achievements', text: 'Visits and reps earn badges and points on a monthly leaderboard.' },
];

function Showcase() {
  const [active, setActive] = useState(FEATURES[0]);
  return (
    <section id="app" className="bg-[#0d0d10] text-white scroll-mt-16">
      <div className="max-w-7xl mx-auto px-5 lg:px-8 py-20 sm:py-28">
        <Heading dark kicker="The app">See it in action</Heading>
        <div className="grid lg:grid-cols-[1fr_1.7fr] gap-8 items-center">
          <div role="tablist" aria-label="App features">
            {FEATURES.map((f) => {
              const on = f.id === active.id;
              return (
                <button key={f.id} type="button" role="tab" aria-selected={on} aria-controls="feature-screen" onClick={() => setActive(f)} className={`w-full text-left p-5 transition-colors ${on ? 'bg-white/10' : 'hover:bg-white/5'}`}>
                  <span className="flex items-center gap-3 font-bold text-lg"><f.icon size={20} className={on ? 'text-[#ff2d78]' : 'text-white/60'} /> {f.name}</span>
                  <span className={`accordion ${on ? 'accordion-open' : ''}`}><span className="block overflow-hidden text-sm text-white/75 leading-relaxed"><span className="block pt-2">{f.text}</span></span></span>
                </button>
              );
            })}
          </div>
          <div id="feature-screen" role="tabpanel" className="border border-white/15 bg-black shadow-2xl overflow-hidden aspect-[16/10]">
            <img key={active.id} src={getImage(active.image)} alt={`${active.name} screen in the Apex Gym app`} className="w-full h-full object-cover object-top animate-fade-in" />
          </div>
        </div>
      </div>
    </section>
  );
}

const QUIZ = [
  { q: 'What do you want most?', a: [['Lose weight', 'cardio'], ['Get stronger', 'workout'], ['Build muscle', 'bodybuilding'], ['Move and feel better', 'fitness']] },
  { q: 'How much have you trained before?', a: [['Never', 'new'], ['On and off', 'some'], ['Regularly', 'regular']] },
  { q: 'How long do you want to commit?', a: [['Just trying it out', 1], ['A few months', 3], ['Half a year', 6], ['All year', 12]] },
];

function Quiz({ plans }) {
  const [answers, setAnswers] = useState([]);
  const step = answers.length;
  const done = step === QUIZ.length;
  let program;
  let plan;
  if (done) {
    // Newcomers learn the movements first, before a high-volume split
    const slug = answers[1] === 'new' && answers[0] === 'bodybuilding' ? 'workout' : answers[1] === 'regular' && answers[0] === 'fitness' ? 'exercise' : answers[0];
    program = PROGRAMS.find((p) => p.slug === slug);
    plan = [...(plans || [])].sort((a, b) => Math.abs(a.durationMonths - answers[2]) - Math.abs(b.durationMonths - answers[2]))[0];
  }
  return (
    <section className="relative bg-black text-white overflow-hidden">
      <Photo name="motivation" className="absolute inset-0 w-full h-full opacity-35" />
      <div className="relative max-w-3xl mx-auto px-5 py-20 sm:py-28 text-center">
        <h2 className="display text-5xl sm:text-7xl">Not sure where to start?</h2>
        <div className="flex justify-center gap-2 my-7" aria-label={`Question ${Math.min(step + 1, 3)} of 3`}>
          {QUIZ.map((_, i) => <span key={i} className={`h-1 w-14 transition-colors duration-500 ${i < step ? 'bg-[#ff2d78]' : 'bg-white/25'}`} />)}
        </div>
        <div key={step} className="animate-page min-h-[230px]" aria-live="polite">
          {!done ? (
            <>
              <p className="text-xl font-semibold mb-6">{QUIZ[step].q}</p>
              <div className="grid sm:grid-cols-2 gap-3">
                {QUIZ[step].a.map(([label, value]) => (
                  <button key={label} type="button" onClick={() => setAnswers([...answers, value])} className="p-4 border border-white/40 bg-black/50 font-semibold hover:bg-[#ff2d78] hover:border-[#ff2d78] transition-colors">{label}</button>
                ))}
              </div>
            </>
          ) : (
            <div className="bg-white text-black p-7 sm:p-9 text-left">
              <p className="text-slate-600">We suggest</p>
              <p className="display text-5xl">{program.name}{plan && <> <span className="text-[#ff2d78]">with {plan.name}</span></>}</p>
              <p className="mt-2 text-slate-700">{program.intro}</p>
              <div className="flex flex-wrap gap-3 mt-6">
                <Button to={`/programs/${program.slug}`} kind="dark">See the program</Button>
                {plan && <Button to={`/register-member?plan=${plan.id}`} kind="outlineDark">Join for ${plan.effectivePrice}</Button>}
                <button type="button" onClick={() => setAnswers([])} className="inline-flex items-center gap-2 text-sm font-semibold px-3 py-3 hover:text-[#ff2d78]"><RotateCcw size={15} /> Start again</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  const plans = usePlans();
  const { products, failed } = useShop();
  return (
    <>
      <Hero />
      <Marquee />
      <Programs />
      <Showcase />
      <section className="max-w-7xl mx-auto px-5 lg:px-8 py-20 sm:py-28">
        <Heading kicker="Membership" link="/pricing" linkText="Compare plans">Simple plans</Heading>
        <PlanCards plans={plans} />
      </section>
      <Quiz plans={plans.data} />
      <section className="max-w-7xl mx-auto px-5 lg:px-8 py-20 sm:py-28">
        <Heading kicker="Coaches" link="/trainers" linkText="Meet the coaches">People who know your name</Heading>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {TRAINERS.map((t, i) => (
            <Reveal key={t.name} delay={i * 80}>
              <Link to="/trainers" className="group block">
                <div className="overflow-hidden aspect-[3/4]"><Photo name={t.image} alt={`${t.name}, ${t.role}`} className="w-full h-full object-top grayscale group-hover:grayscale-0 group-hover:scale-105 transition duration-700" /></div>
                <h3 className="font-bold mt-3">{t.name}</h3>
                <p className="text-sm text-slate-600">{t.role}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
      {!failed && (
        <section className="bg-slate-100">
          <div className="max-w-7xl mx-auto px-5 lg:px-8 py-20 sm:py-28">
            <Heading kicker="Shop" link="/shop" linkText="All products">Gear that lasts</Heading>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {products ? products.slice(0, 4).map((p, i) => <ProductCard key={p.id} product={p} delay={i * 70} />) : [1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-80" />)}
            </div>
          </div>
        </section>
      )}
      <section className="max-w-7xl mx-auto px-5 lg:px-8 py-20 sm:py-28">
        <Heading kicker="Blog" link="/blog" linkText="All articles">Worth reading</Heading>
        <PostCards />
      </section>
      <section className="relative bg-black text-white overflow-hidden">
        <Photo name="join" className="absolute inset-0 w-full h-full opacity-50" />
        <Reveal className="relative max-w-7xl mx-auto px-5 lg:px-8 py-28 sm:py-40">
          <h2 className="display text-6xl sm:text-9xl">Day one is today</h2>
          <ul className="flex flex-wrap gap-x-7 gap-y-2 mt-3 mb-8 text-white/90">
            {['Online registration', 'Pay at the desk', 'Pause when you need to'].map((x) => <li key={x} className="flex items-center gap-2"><Check size={17} className="text-[#ff2d78]" />{x}</li>)}
          </ul>
          <Button to="/register-member">Join Apex</Button>
        </Reveal>
      </section>
    </>
  );
}

export function PostCards() {
  return (
    <div className="grid md:grid-cols-3 gap-6">
      {POSTS.map((p, i) => (
        <Reveal key={p.slug} delay={i * 80}>
          <Link to={`/blog/${p.slug}`} className="group block">
            <div className="overflow-hidden aspect-[4/3]"><Photo name={p.image} alt="" className="w-full h-full group-hover:scale-105 transition-transform duration-700" /></div>
            <h3 className="font-bold text-xl mt-4 group-hover:text-[#ff2d78] transition-colors">{p.title}</h3>
            <p className="text-slate-600 mt-1">{p.summary}</p>
            <p className="text-sm text-slate-500 mt-2">{p.minutes} min read</p>
          </Link>
        </Reveal>
      ))}
    </div>
  );
}
