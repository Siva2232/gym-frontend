import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { workoutAPI } from '../../services/api';
import { Dumbbell, Check, Moon, ChevronDown, ChevronUp, Play, RotateCcw } from 'lucide-react';
import Card, { CardHeader } from '../../components/ui/Card';
import toast from 'react-hot-toast';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const DIFF_COLOR = { beginner: 'badge-green', intermediate: 'badge-amber', advanced: 'badge-red' };
const MUSCLE_COLOR = { chest: 'text-red-400', back: 'text-blue-400', shoulders: 'text-purple-400', biceps: 'text-green-400', triceps: 'text-cyan-400', legs: 'text-orange-400', glutes: 'text-pink-400', abs: 'text-amber-400', cardio: 'text-rose-400', full_body: 'text-violet-400' };

export default function WorkoutPlan() {
  const [workout, setWorkout] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState(new Date().toLocaleDateString('en', { weekday: 'long' }));
  const [expanded, setExpanded] = useState({});
  const [completing, setCompleting] = useState(null);
  const [completedSessions, setCompletedSessions] = useState({});

  useEffect(() => {
    workoutAPI.getMyWorkout()
      .then((r) => setWorkout(r.data.data))
      .catch(() => setWorkout(null))
      .finally(() => setLoading(false));
  }, []);

  const todayPlan = workout?.weeklyPlan?.find((d) => d.day === selectedDay);
  const completedExercises = completedSessions[selectedDay] || new Set();

  const toggleExercise = (name) => {
    setCompletedSessions((p) => {
      const set = new Set(p[selectedDay] || []);
      if (set.has(name)) set.delete(name); else set.add(name);
      return { ...p, [selectedDay]: set };
    });
  };

  const markDayComplete = async () => {
    if (!workout) return;
    const dayIndex = DAYS.indexOf(selectedDay);
    setCompleting(dayIndex);
    try {
      await workoutAPI.complete(workout._id, { dayIndex });
      toast.success('Workout completed! Great job! 💪');
      const r = await workoutAPI.getMyWorkout();
      setWorkout(r.data.data);
    } catch {
      toast.error('Failed to mark workout');
    } finally {
      setCompleting(null);
    }
  };

  // Is today's workout logged?
  const todayDayIndex = DAYS.indexOf(selectedDay);
  const isCompletedInDB = workout?.completionLog?.some((log) => log.dayIndex === todayDayIndex && new Date(log.completedAt).toDateString() === new Date().toDateString());

  if (loading) return (
    <div className="p-6 space-y-3">
      {Array.from({ length: 4 }).map((_, i) => <div key={i} className="glass-card h-20 animate-pulse" />)}
    </div>
  );

  if (!workout) return (
    <div className="p-6">
      <Card>
        <div className="py-14 text-center">
          <Dumbbell size={48} className="text-slate-700 mx-auto mb-4" />
          <p className="text-slate-400 font-semibold">No workout plan assigned yet</p>
          <p className="text-slate-600 text-sm mt-1">Your trainer will assign a training program soon</p>
        </div>
      </Card>
    </div>
  );

  const exercisesTotal = todayPlan?.exercises?.length || 0;
  const completedCount = completedExercises.size;

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">{workout.title}</h1>
          <p className="text-sm text-slate-500 mt-0.5">{workout.daysPerWeek}x/week • {workout.duration} weeks</p>
        </div>
      </div>

      {/* Day selector */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {DAYS.map((d) => {
          const isToday = d === new Date().toLocaleDateString('en', { weekday: 'long' });
          const hasPlan = workout.weeklyPlan?.some((dp) => dp.day === d);
          const dayPlan = workout.weeklyPlan?.find((dp) => dp.day === d);
          return (
            <button
              key={d}
              onClick={() => setSelectedDay(d)}
              className="flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all"
              style={{
                background: selectedDay === d ? 'rgba(59,130,246,0.2)' : 'rgba(255,255,255,0.03)',
                border: `1px solid ${selectedDay === d ? 'rgba(59,130,246,0.4)' : isToday ? 'rgba(59,130,246,0.15)' : 'rgba(255,255,255,0.05)'}`,
                color: selectedDay === d ? '#60a5fa' : hasPlan ? '#94a3b8' : '#334155',
              }}
            >
              {d.slice(0, 3)}
              {dayPlan?.isRestDay && <span className="ml-1 text-amber-500">·</span>}
            </button>
          );
        })}
      </div>

      {/* Day content */}
      {!todayPlan ? (
        <Card><div className="py-10 text-center text-slate-600 text-sm">No workout scheduled for {selectedDay}</div></Card>
      ) : todayPlan.isRestDay ? (
        <Card>
          <div className="py-14 text-center">
            <Moon size={40} className="text-amber-500/40 mx-auto mb-3" />
            <p className="text-amber-400 font-semibold text-lg">Rest Day</p>
            <p className="text-slate-500 text-sm mt-1">Focus on recovery, sleep, and light stretching</p>
          </div>
        </Card>
      ) : (
        <>
          {/* Progress bar */}
          <div className="glass-card p-4">
            <div className="flex items-center justify-between mb-3">
              <div>
                {todayPlan.focus && <p className="text-sm font-semibold text-blue-400 mb-0.5">Focus: {todayPlan.focus}</p>}
                <p className="text-xs text-slate-500">{completedCount} / {exercisesTotal} exercises completed</p>
              </div>
              {isCompletedInDB ? (
                <span className="badge badge-green"><Check size={10} /> Completed</span>
              ) : (
                <button
                  onClick={markDayComplete}
                  disabled={completing === todayDayIndex}
                  className="btn-primary text-sm py-2"
                >
                  {completing === todayDayIndex ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <><Check size={13} /> Complete Workout</>
                  )}
                </button>
              )}
            </div>
            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{ background: 'linear-gradient(90deg, #3b82f6, #7c3aed)' }}
                initial={{ width: 0 }}
                animate={{ width: `${exercisesTotal ? (completedCount / exercisesTotal) * 100 : 0}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>
          </div>

          {/* Exercises */}
          <div className="space-y-3">
            {todayPlan.exercises?.map((ex, i) => {
              const isDone = completedExercises.has(ex.name);
              const isOpen = expanded[`${selectedDay}-${i}`];
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="glass-card overflow-hidden"
                  style={{ border: `1px solid ${isDone ? 'rgba(34,197,94,0.25)' : 'rgba(255,255,255,0.06)'}` }}
                >
                  <div className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => toggleExercise(ex.name)}
                        className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 transition-all"
                        style={{
                          background: isDone ? 'rgba(34,197,94,0.2)' : 'rgba(255,255,255,0.04)',
                          border: `1.5px solid ${isDone ? 'rgba(34,197,94,0.5)' : 'rgba(255,255,255,0.1)'}`,
                        }}
                      >
                        {isDone && <Check size={12} className="text-green-400" />}
                      </button>
                      <div>
                        <p className={`text-sm font-semibold transition-colors ${isDone ? 'text-slate-500 line-through' : 'text-white'}`}>{ex.name}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className={`text-xs ${MUSCLE_COLOR[ex.muscleGroup] || 'text-slate-500'} capitalize`}>{ex.muscleGroup}</span>
                          {ex.difficulty && <span className={`badge text-xs ${DIFF_COLOR[ex.difficulty] || 'badge-blue'}`}>{ex.difficulty}</span>}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="text-xs font-bold text-white">{ex.sets}×{ex.reps}</p>
                        {ex.weight && <p className="text-xs text-slate-500">{ex.weight} kg</p>}
                      </div>
                      <button onClick={() => setExpanded((p) => ({ ...p, [`${selectedDay}-${i}`]: !p[`${selectedDay}-${i}`] }))} className="p-1.5 text-slate-600 hover:text-slate-400 transition-colors">
                        {isOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                      </button>
                    </div>
                  </div>

                  {isOpen && ex.videoUrl && (
                    <div className="px-4 pb-4 pt-1" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
                      <a href={ex.videoUrl} target="_blank" rel="noreferrer" className="btn-ghost text-xs py-2 w-full">
                        <Play size={12} /> Watch Tutorial
                      </a>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
