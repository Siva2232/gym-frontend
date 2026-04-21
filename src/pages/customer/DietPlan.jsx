import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { dietAPI } from '../../services/api';
import { Utensils, Check, Droplets, Flame, ChevronDown, ChevronUp, Apple } from 'lucide-react';
import Card, { CardHeader } from '../../components/ui/Card';
import toast from 'react-hot-toast';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const MEAL_COLORS = {
  breakfast: { bg: 'rgba(245,158,11,0.1)', text: 'text-amber-400', border: 'rgba(245,158,11,0.2)' },
  morning_snack: { bg: 'rgba(34,197,94,0.08)', text: 'text-green-400', border: 'rgba(34,197,94,0.15)' },
  lunch: { bg: 'rgba(59,130,246,0.1)', text: 'text-blue-400', border: 'rgba(59,130,246,0.2)' },
  evening_snack: { bg: 'rgba(6,182,212,0.08)', text: 'text-cyan-400', border: 'rgba(6,182,212,0.15)' },
  dinner: { bg: 'rgba(139,92,246,0.1)', text: 'text-violet-400', border: 'rgba(139,92,246,0.2)' },
  post_workout: { bg: 'rgba(239,68,68,0.08)', text: 'text-red-400', border: 'rgba(239,68,68,0.15)' },
};

export default function DietPlan() {
  const [diet, setDiet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState(new Date().toLocaleDateString('en', { weekday: 'long' }));
  const [completing, setCompleting] = useState(null);
  const [expanded, setExpanded] = useState({});

  useEffect(() => {
    dietAPI.getMyDiet()
      .then((r) => setDiet(r.data.data))
      .catch(() => setDiet(null))
      .finally(() => setLoading(false));
  }, []);

  const completeMeal = async (mealIndex) => {
    if (!diet) return;
    setCompleting(mealIndex);
    try {
      await dietAPI.completeMeal(diet._id, { dayIndex: DAYS.indexOf(selectedDay), mealIndex });
      toast.success('Meal marked as completed!');
      const r = await dietAPI.getMyDiet();
      setDiet(r.data.data);
    } catch {
      toast.error('Failed to mark meal');
    } finally {
      setCompleting(null);
    }
  };

  if (loading) return (
    <div className="p-6 space-y-3">
      {Array.from({ length: 4 }).map((_, i) => <div key={i} className="glass-card h-20 animate-pulse" />)}
    </div>
  );

  if (!diet) return (
    <div className="p-6">
      <Card>
        <div className="py-14 text-center">
          <Utensils size={48} className="text-slate-700 mx-auto mb-4" />
          <p className="text-slate-400 font-semibold">No diet plan assigned yet</p>
          <p className="text-slate-600 text-sm mt-1">Your trainer will assign a nutrition plan soon</p>
        </div>
      </Card>
    </div>
  );

  const todayPlan = diet.weeklyPlan?.find((d) => d.day === selectedDay);
  const totalCal = todayPlan?.meals?.reduce((s, m) => s + (m.foods?.reduce((fs, f) => fs + (Number(f.calories) || 0), 0) || 0), 0) || 0;
  const totalProtein = todayPlan?.meals?.reduce((s, m) => s + (m.foods?.reduce((fs, f) => fs + (Number(f.protein) || 0), 0) || 0), 0) || 0;
  const totalCarbs = todayPlan?.meals?.reduce((s, m) => s + (m.foods?.reduce((fs, f) => fs + (Number(f.carbs) || 0), 0) || 0), 0) || 0;

  // Completed meals for today
  const todayDayIndex = DAYS.indexOf(selectedDay);
  const completedMeals = diet.completionLog
    ?.filter((log) => log.dayIndex === todayDayIndex)
    ?.map((log) => log.mealIndex) || [];

  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-xl font-bold text-white">{diet.title}</h1>
        <p className="text-sm text-slate-500 mt-0.5">Your personalized nutrition plan</p>
      </div>

      {/* Day selector */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {DAYS.map((d) => {
          const isToday = d === new Date().toLocaleDateString('en', { weekday: 'long' });
          const hasPlan = diet.weeklyPlan?.some((dp) => dp.day === d);
          return (
            <button
              key={d}
              onClick={() => setSelectedDay(d)}
              className="flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all"
              style={{
                background: selectedDay === d ? 'rgba(139,92,246,0.2)' : 'rgba(255,255,255,0.03)',
                border: `1px solid ${selectedDay === d ? 'rgba(139,92,246,0.4)' : isToday ? 'rgba(139,92,246,0.15)' : 'rgba(255,255,255,0.05)'}`,
                color: selectedDay === d ? '#a78bfa' : hasPlan ? '#94a3b8' : '#334155',
              }}
            >
              {d.slice(0, 3)}
              {isToday && <span className="ml-1 text-xs">•</span>}
            </button>
          );
        })}
      </div>

      {/* Daily summary */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Calories', value: `${totalCal} kcal`, icon: Flame, color: 'text-amber-400', bg: 'rgba(245,158,11,0.1)' },
          { label: 'Protein', value: `${totalProtein}g`, icon: Apple, color: 'text-green-400', bg: 'rgba(34,197,94,0.1)' },
          { label: 'Water', value: `${diet.waterIntake || 2500} ml`, icon: Droplets, color: 'text-cyan-400', bg: 'rgba(6,182,212,0.1)' },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="glass-card p-4 text-center">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center mx-auto mb-2" style={{ background: bg }}>
              <Icon size={14} className={color} />
            </div>
            <p className={`text-base font-bold ${color}`}>{value}</p>
            <p className="text-xs text-slate-600 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Meals */}
      {!todayPlan ? (
        <Card>
          <div className="py-10 text-center text-slate-600 text-sm">No meal plan for {selectedDay}</div>
        </Card>
      ) : (
        <div className="space-y-3">
          {todayPlan.meals?.map((meal, mi) => {
            const mealCal = meal.foods?.reduce((s, f) => s + (Number(f.calories) || 0), 0) || 0;
            const isCompleted = completedMeals.includes(mi);
            const isOpen = expanded[`${selectedDay}-${mi}`];
            const mc = MEAL_COLORS[meal.mealType] || MEAL_COLORS.breakfast;
            return (
              <motion.div
                key={mi}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: mi * 0.05 }}
                className="glass-card overflow-hidden"
                style={{ border: isCompleted ? '1px solid rgba(34,197,94,0.25)' : '1px solid rgba(255,255,255,0.06)' }}
              >
                <div className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: mc.bg, border: `1px solid ${mc.border}` }}>
                      <Utensils size={14} className={mc.text} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white capitalize">{meal.mealType?.replace('_', ' ')}</p>
                      <p className="text-xs text-slate-500">{meal.time} • {meal.foods?.length} foods • {mealCal} kcal</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {isCompleted ? (
                      <span className="badge badge-green text-xs"><Check size={9} /> Done</span>
                    ) : (
                      <button
                        onClick={() => completeMeal(mi)}
                        disabled={completing === mi}
                        className="btn-ghost text-xs py-1.5 px-3"
                      >
                        {completing === mi ? <div className="w-3 h-3 border border-white/30 border-t-white rounded-full animate-spin" /> : <Check size={11} />}
                        Complete
                      </button>
                    )}
                    <button onClick={() => setExpanded((p) => ({ ...p, [`${selectedDay}-${mi}`]: !p[`${selectedDay}-${mi}`] }))} className="p-1.5 text-slate-600 hover:text-slate-400 transition-colors">
                      {isOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: 'auto' }}
                    exit={{ height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-4 space-y-1.5" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
                      <div className="grid grid-cols-5 gap-2 pt-3 pb-1">
                        {['Food', 'Cal', 'Protein', 'Carbs', 'Fat'].map((h) => (
                          <p key={h} className="text-xs text-slate-600 font-medium">{h}</p>
                        ))}
                      </div>
                      {meal.foods?.map((f, fi) => (
                        <div key={fi} className="grid grid-cols-5 gap-2 py-1.5 rounded-lg px-1" style={{ background: 'rgba(255,255,255,0.02)' }}>
                          <p className="text-xs text-white truncate">{f.name}</p>
                          <p className="text-xs text-amber-400">{f.calories}</p>
                          <p className="text-xs text-green-400">{f.protein ? `${f.protein}g` : '—'}</p>
                          <p className="text-xs text-blue-400">{f.carbs ? `${f.carbs}g` : '—'}</p>
                          <p className="text-xs text-orange-400">{f.fat ? `${f.fat}g` : '—'}</p>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
