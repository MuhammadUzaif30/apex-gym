import React, { useEffect, useState } from 'react';
import { Camera, CalendarCheck, Crown, Flame, Footprints, Gem, Lock, Moon, Repeat, Sunrise, Trophy } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Card, Loaded, PageHeader, useApi } from '../../components/ui/page';

const ICONS = { 'first-visit': Footprints, 'streak-5': Flame, 'streak-14': Gem, 'visits-25': CalendarCheck, 'early-bird': Sunrise, 'night-owl': Moon, 'first-reps': Camera, 'reps-100': Repeat, 'reps-500': Crown, 'clean-form': Trophy };

export default function AchievementsPage() {
  const { user } = useAuth();
  const state = useApi('/api/fitness/achievements');
  const [fresh, setFresh] = useState([]);

  // Celebrate badges unlocked since this member last opened the page
  useEffect(() => {
    if (!state.data || !user?.memberId) return;
    const key = `apex_badges_${user.memberId}`;
    const unlocked = state.data.badges.filter((b) => b.unlocked).map((b) => b.id);
    const known = JSON.parse(localStorage.getItem(key) || '[]');
    setFresh(unlocked.filter((id) => !known.includes(id)));
    localStorage.setItem(key, JSON.stringify(unlocked));
  }, [state.data, user?.memberId]);

  return (
    <div className="space-y-6">
      <PageHeader title="My" accent="Achievements" text="Badges come from your real check-ins and Rep Counter sets." />
      <Loaded state={state}>
        {({ badges, leaderboard }) => (
          <div className="grid xl:grid-cols-[1.6fr_1fr] gap-6 items-start">
            <div>
              <p className="font-bold text-slate-900 mb-3">{badges.filter((b) => b.unlocked).length} of {badges.length} unlocked</p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {badges.map((b, i) => {
                  const Icon = ICONS[b.id] || Trophy;
                  const isNew = fresh.includes(b.id);
                  return (
                    <Card key={b.id} className={`relative overflow-hidden text-center !p-5 ${isNew ? 'badge-new' : ''}`}>
                      <div style={isNew ? { animationDelay: `${i * 90}ms` } : undefined} className={`mx-auto w-16 h-16 rounded-full grid place-items-center mb-3 ${b.unlocked ? 'bg-[#ff2d78] text-white shadow-lg shadow-[#ff2d78]/30' : 'bg-slate-100 text-slate-500'} ${isNew ? 'badge-spin' : ''}`}>
                        {b.unlocked ? <Icon size={28} /> : <Lock size={22} />}
                      </div>
                      <p className="font-black">{b.name}</p>
                      <p className="text-xs text-slate-600 mt-1 min-h-[2rem]">{b.description}</p>
                      <div className="h-1.5 rounded-full bg-slate-200 mt-3 overflow-hidden"><div className="h-full rounded-full bg-[#ff2d78] grow-x" style={{ width: `${(b.progress / b.target) * 100}%` }} /></div>
                      <p className="text-xs font-semibold text-slate-600 mt-1.5">{b.unlocked ? 'Unlocked' : `${b.progress} of ${b.target}`}</p>
                    </Card>
                  );
                })}
              </div>
            </div>
            <Card>
              <h2 className="text-lg font-black">This month's leaderboard</h2>
              <p className="text-xs text-slate-600 mb-4">10 points per visit, 1 point per 5 reps</p>
              {leaderboard.length === 0 ? <p className="py-8 text-center text-slate-600">The first check-in of the month takes the lead.</p> : (
                <ol className="space-y-1.5">
                  {leaderboard.slice(0, 10).map((r, i) => (
                    <li key={i} className={`flex items-center gap-3 px-3 py-2.5 rounded-xl ${r.me ? 'bg-[#1c1e23] text-white' : i % 2 ? '' : 'bg-slate-50'}`}>
                      <span className={`w-7 text-center font-black ${i < 3 ? 'text-[#ff2d78]' : ''}`}>{i + 1}</span>
                      <span className="flex-1 min-w-0"><span className="font-bold block truncate">{r.name}{r.me && ' (you)'}</span><span className={`text-xs ${r.me ? 'text-white/75' : 'text-slate-600'}`}>{r.visits} visits, {r.reps} reps</span></span>
                      <span className="font-black">{r.points}</span>
                    </li>
                  ))}
                </ol>
              )}
            </Card>
          </div>
        )}
      </Loaded>
    </div>
  );
}
