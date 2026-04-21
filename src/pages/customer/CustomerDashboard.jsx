import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { dietAPI, workoutAPI, progressAPI } from '../../services/api';
import { Utensils, Dumbbell, TrendingUp, Flame, Droplets, Target, Calendar, ChevronRight, UserCheck } from 'lucide-react';
import Card, { CardHeader } from '../../components/ui/Card';
import Avatar from '../../components/ui/Avatar';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';

const GOAL_LABEL = { weight_loss: 'Weight Loss', muscle_gain: 'Muscle Gain', maintenance: 'Maintenance', general_fitness: 'General Fitness' };
const GOAL_COLOR = { weight_loss: 'badge-red', muscle_gain: 'badge-blue', maintenance: 'badge-amber', general_fitness: 'badge-green' };

export default function CustomerDashboard() {
  const { user } = useSelector((s) => s.auth);
  const [dietData, setDietData] = useState(null);
  const [workoutData, setWorkoutData] = useState(null);
  const [progressData, setProgressData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([
      dietAPI.getMyDiet(),
      workoutAPI.getMyWorkout(),
      progressAPI.getMyProgress(),
    ]).then(([d, w, p]) => {
      if (d.status === 'fulfilled') setDietData(d.value.data.data);
      if (w.status === 'fulfilled') setWorkoutData(w.value.data.data);
      if (p.status === 'fulfilled') setProgressData(p.value.data.data);
    }).finally(() => setLoading(false));
  }, []);

  // Today's day name
  const todayName = new Date().toLocaleDateString('en', { weekday: 'long' });
  const todayWorkout = workoutData?.weeklyPlan?.find((d) => d.day === todayName);
  const todayDiet = dietData?.weeklyPlan?.find((d) => d.day === todayName);
  const latestMeasurement = progressData?.measurements?.at(-1);

  const totalCaloriesToday = todayDiet?.meals?.reduce((sum, m) =>
    sum + (m.foods?.reduce((s, f) => s + (Number(f.calories) || 0), 0) || 0), 0) || 0;

  return (
    <div className="p-6 space-y-5">
      {/* Welcome banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl p-6"
        style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.25) 0%, rgba(6,182,212,0.1) 100%)', border: '1px solid rgba(139,92,246,0.25)' }}
      >
        <div className="absolute top-0 right-0 w-64 h-64 opacity-10" style={{ background: 'radial-gradient(circle, #7c3aed, transparent)', transform: 'translate(30%,-30%)' }} />
        <div className="flex items-center justify-between relative z-10 flex-wrap gap-3">
          <div>
            <h1 className="text-xl font-bold text-white">Welcome back, {user?.name?.split(' ')[0]}! 🏋️</h1>
            <p className="text-slate-400 text-sm mt-1">
              Today is <span className="text-white">{todayName}</span>.{' '}
              {todayWorkout?.isRestDay ? (
                <span className="text-amber-400">Rest day — recover well!</span>
              ) : todayWorkout ? (
                <span className="text-white">Focus: <span className="text-violet-400 font-semibold">{todayWorkout.focus || 'Training'}</span></span>
              ) : (
                <span className="text-slate-500">No workout scheduled.</span>
              )}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className={`badge ${GOAL_COLOR[user?.goal] || 'badge-blue'}`}>
              <Target size={9} /> {GOAL_LABEL[user?.goal] || 'General Fitness'}
            </span>
          </div>
        </div>
      </motion.div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Today's Calories",
            value: totalCaloriesToday ? `${totalCaloriesToday} kcal` : '—',
            icon: Flame,
            color: '#f59e0b',
            bg: 'rgba(245,158,11,0.1)',
            to: '/customer/diet',
          },
          {
            label: 'Water Goal',
            value: dietData ? `${dietData.waterIntake || 2500} ml` : '—',
            icon: Droplets,
            color: '#06b6d4',
            bg: 'rgba(6,182,212,0.1)',
            to: '/customer/diet',
          },
          {
            label: 'Current Weight',
            value: latestMeasurement ? `${latestMeasurement.weight} kg` : '—',
            icon: TrendingUp,
            color: '#7c3aed',
            bg: 'rgba(124,58,237,0.1)',
            to: '/customer/progress',
          },
          {
            label: "Today's Exercises",
            value: todayWorkout && !todayWorkout.isRestDay ? `${todayWorkout.exercises?.length || 0} exercises` : '—',
            icon: Dumbbell,
            color: '#3b82f6',
            bg: 'rgba(59,130,246,0.1)',
            to: '/customer/workout',
          },
        ].map(({ label, value, icon: Icon, color, bg, to }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            className="glass-card-hover p-4"
          >
            <Link to={to}>
              <div className="flex items-center justify-between mb-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: bg }}>
                  <Icon size={16} style={{ color }} />
                </div>
                <ChevronRight size={12} className="text-slate-600" />
              </div>
              <p className="text-lg font-bold text-white">{loading ? '...' : value}</p>
              <p className="text-xs text-slate-500 mt-0.5">{label}</p>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Today's Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Today's meals */}
        <Card>
          <CardHeader
            title="Today's Meals"
            subtitle={todayName}
            icon={Utensils}
            action={<Link to="/customer/diet" className="text-xs text-violet-400 flex items-center gap-1">View Plan <ChevronRight size={11} /></Link>}
          />
          {loading ? (
            <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-10 glass-card animate-pulse" />)}</div>
          ) : !todayDiet ? (
            <div className="py-8 text-center text-slate-600 text-sm">No diet plan for today</div>
          ) : (
            <div className="space-y-2">
              {todayDiet.meals?.map((meal, i) => {
                const mealCal = meal.foods?.reduce((s, f) => s + (Number(f.calories) || 0), 0) || 0;
                return (
                  <div key={i} className="flex items-center justify-between p-2.5 rounded-xl" style={{ background: 'rgba(255,255,255,0.02)' }}>
                    <div>
                      <p className="text-sm font-medium text-white capitalize">{meal.mealType?.replace('_', ' ')}</p>
                      <p className="text-xs text-slate-500">{meal.time} • {meal.foods?.length} foods</p>
                    </div>
                    <span className="text-xs font-semibold text-amber-400">{mealCal} kcal</span>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Today's workout */}
        <Card>
          <CardHeader
            title="Today's Workout"
            subtitle={todayName}
            icon={Dumbbell}
            action={<Link to="/customer/workout" className="text-xs text-violet-400 flex items-center gap-1">View Plan <ChevronRight size={11} /></Link>}
          />
          {loading ? (
            <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-10 glass-card animate-pulse" />)}</div>
          ) : !todayWorkout ? (
            <div className="py-8 text-center text-slate-600 text-sm">No workout planned for today</div>
          ) : todayWorkout.isRestDay ? (
            <div className="py-8 text-center">
              <Calendar size={36} className="text-amber-500/40 mx-auto mb-2" />
              <p className="text-amber-400 font-medium">Rest Day</p>
              <p className="text-slate-600 text-sm">Take it easy and recover</p>
            </div>
          ) : (
            <div className="space-y-2">
              {todayWorkout.focus && (
                <div className="px-2.5 py-1.5 rounded-lg mb-2" style={{ background: 'rgba(59,130,246,0.08)' }}>
                  <p className="text-xs text-blue-400 font-semibold">Focus: {todayWorkout.focus}</p>
                </div>
              )}
              {todayWorkout.exercises?.slice(0, 5).map((ex, i) => (
                <div key={i} className="flex items-center justify-between p-2.5 rounded-xl" style={{ background: 'rgba(255,255,255,0.02)' }}>
                  <div>
                    <p className="text-sm font-medium text-white">{ex.name}</p>
                    <p className="text-xs text-slate-500 capitalize">{ex.muscleGroup}</p>
                  </div>
                  <span className="text-xs text-slate-400">{ex.sets}×{ex.reps}{ex.weight ? ` @ ${ex.weight}kg` : ''}</span>
                </div>
              ))}
              {todayWorkout.exercises?.length > 5 && (
                <p className="text-xs text-slate-600 text-center pt-1">+{todayWorkout.exercises.length - 5} more exercises</p>
              )}
            </div>
          )}
        </Card>
      </div>

      {/* Trainer info */}
      {user?.trainerId && (
        <Card>
          <CardHeader title="My Trainer" icon={UserCheck} />
          <div className="flex items-center gap-4">
            <Avatar name={user.trainerId?.name || 'T'} size="lg" />
            <div>
              <p className="font-semibold text-white text-sm">{user.trainerId?.name || 'Your Trainer'}</p>
              <p className="text-xs text-slate-500">{user.trainerId?.email || ''}</p>
              <p className="text-xs text-violet-400 mt-1">Your personal trainer</p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
