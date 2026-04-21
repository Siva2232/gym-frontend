import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { workoutAPI, trainerAPI } from '../../services/api';
import { Dumbbell, Plus, Edit, Trash2, ChevronDown, ChevronUp, Moon } from 'lucide-react';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Card, { CardHeader } from '../../components/ui/Card';
import Avatar from '../../components/ui/Avatar';
import toast from 'react-hot-toast';

const MUSCLE_GROUPS = ['chest', 'back', 'shoulders', 'biceps', 'triceps', 'legs', 'glutes', 'abs', 'cardio', 'full_body'];
const DIFFICULTIES = ['beginner', 'intermediate', 'advanced'];
const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const emptyExercise = () => ({ name: '', sets: 3, reps: 10, weight: '', muscleGroup: 'chest', difficulty: 'beginner', duration: '', videoUrl: '' });
const emptyDay = () => ({ day: 'Monday', focus: '', isRestDay: false, exercises: [emptyExercise()] });

export default function WorkoutPlans() {
  const [workouts, setWorkouts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [expanded, setExpanded] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const [form, setForm] = useState({
    customerId: '',
    title: '',
    description: '',
    daysPerWeek: 4,
    duration: 8,
    weeklyPlan: [emptyDay()],
  });

  const load = () => {
    setLoading(true);
    Promise.all([workoutAPI.getAll(), trainerAPI.getCustomers({ limit: 100 })])
      .then(([w, c]) => { setWorkouts(w.data.data); setCustomers(c.data.data); })
      .catch(() => toast.error('Failed to load workouts'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditTarget(null);
    setForm({ customerId: '', title: '', description: '', daysPerWeek: 4, duration: 8, weeklyPlan: [emptyDay()] });
    setModal(true);
  };

  const openEdit = (w) => {
    setEditTarget(w);
    setForm({
      customerId: w.customerId?._id || w.customerId,
      title: w.title,
      description: w.description || '',
      daysPerWeek: w.daysPerWeek,
      duration: w.duration,
      weeklyPlan: w.weeklyPlan?.length ? w.weeklyPlan : [emptyDay()],
    });
    setModal(true);
  };

  const setF = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const addDay = () => setForm((p) => ({ ...p, weeklyPlan: [...p.weeklyPlan, emptyDay()] }));
  const removeDay = (i) => setForm((p) => ({ ...p, weeklyPlan: p.weeklyPlan.filter((_, idx) => idx !== i) }));

  const setDay = (di, k, v) => setForm((p) => {
    const wp = [...p.weeklyPlan];
    wp[di] = { ...wp[di], [k]: v };
    return { ...p, weeklyPlan: wp };
  });

  const addExercise = (di) => setForm((p) => {
    const wp = [...p.weeklyPlan];
    wp[di] = { ...wp[di], exercises: [...(wp[di].exercises || []), emptyExercise()] };
    return { ...p, weeklyPlan: wp };
  });

  const removeExercise = (di, ei) => setForm((p) => {
    const wp = [...p.weeklyPlan];
    wp[di] = { ...wp[di], exercises: wp[di].exercises.filter((_, i) => i !== ei) };
    return { ...p, weeklyPlan: wp };
  });

  const setExercise = (di, ei, k, v) => setForm((p) => {
    const wp = [...p.weeklyPlan];
    const exs = [...wp[di].exercises];
    exs[ei] = { ...exs[ei], [k]: v };
    wp[di] = { ...wp[di], exercises: exs };
    return { ...p, weeklyPlan: wp };
  });

  const handleSave = async () => {
    if (!form.customerId || !form.title) return toast.error('Customer and title required');
    setSaving(true);
    try {
      if (editTarget) {
        await workoutAPI.update(editTarget._id, form);
        toast.success('Workout plan updated!');
      } else {
        await workoutAPI.create(form);
        toast.success('Workout plan created!');
      }
      setModal(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await workoutAPI.delete(id);
      toast.success('Workout plan deleted');
      setDeleteId(null);
      load();
    } catch {
      toast.error('Delete failed');
    }
  };

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Workout Plans</h1>
          <p className="text-sm text-slate-500 mt-0.5">Build and manage training programs</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus size={15} /> Create Plan
        </button>
      </div>

      {loading ? (
        <div className="grid gap-4">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="glass-card h-24 animate-pulse" />)}
        </div>
      ) : workouts.length === 0 ? (
        <Card>
          <div className="py-14 text-center">
            <Dumbbell size={48} className="text-slate-700 mx-auto mb-4" />
            <p className="text-slate-400 font-semibold">No workout plans yet</p>
            <button onClick={openCreate} className="btn-primary mt-4">
              <Plus size={14} /> Create First Plan
            </button>
          </div>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {workouts.map((w, i) => {
            const cust = customers.find((c) => c._id === (w.customerId?._id || w.customerId));
            const open = expanded === w._id;
            return (
              <motion.div key={w._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="glass-card">
                <div className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3">
                    {cust ? <Avatar name={cust.name} size="sm" /> : <div className="w-8 h-8 rounded-full bg-slate-700" />}
                    <div>
                      <p className="text-white font-semibold text-sm">{w.title}</p>
                      <p className="text-xs text-slate-500">{cust?.name || '—'} • {w.daysPerWeek}x/week • {w.duration} weeks</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => openEdit(w)} className="p-1.5 rounded-lg hover:bg-white/5 text-slate-500 hover:text-violet-400 transition-colors"><Edit size={13} /></button>
                    <button onClick={() => setDeleteId(w._id)} className="p-1.5 rounded-lg hover:bg-white/5 text-slate-500 hover:text-red-400 transition-colors"><Trash2 size={13} /></button>
                    <button onClick={() => setExpanded(open ? null : w._id)} className="p-1.5 rounded-lg hover:bg-white/5 text-slate-500 transition-colors">
                      {open ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                    </button>
                  </div>
                </div>
                {open && (
                  <div className="border-t px-4 py-3 space-y-2" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
                    {w.weeklyPlan?.map((day, di) => (
                      <div key={di} className="p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.02)' }}>
                        <div className="flex items-center gap-2 mb-2">
                          <p className="text-xs font-bold text-blue-400">{day.day}</p>
                          {day.isRestDay && <span className="badge badge-amber text-xs"><Moon size={8} /> Rest</span>}
                          {day.focus && <span className="text-xs text-slate-500">— {day.focus}</span>}
                        </div>
                        {!day.isRestDay && day.exercises?.map((ex, ei) => (
                          <p key={ei} className="text-xs text-slate-500 ml-2">
                            {ex.name} — {ex.sets}×{ex.reps} {ex.weight ? `@ ${ex.weight}kg` : ''} <span className="text-slate-700">({ex.muscleGroup})</span>
                          </p>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Delete Confirm */}
      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Workout Plan" size="sm">
        <p className="text-slate-400 text-sm mb-5">Permanently delete this workout plan?</p>
        <div className="flex gap-3">
          <button onClick={() => setDeleteId(null)} className="btn-ghost flex-1">Cancel</button>
          <button onClick={() => handleDelete(deleteId)} className="btn-danger flex-1">Delete</button>
        </div>
      </Modal>

      {/* Create/Edit Modal */}
      <Modal isOpen={modal} onClose={() => setModal(false)} title={editTarget ? 'Edit Workout Plan' : 'Create Workout Plan'} size="xl">
        <div className="flex flex-col gap-5 max-h-[70vh] overflow-y-auto pr-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-slate-300 block mb-1.5">Customer *</label>
              <select className="input-field" value={form.customerId} onChange={setF('customerId')}>
                <option value="">— Select Customer —</option>
                {customers.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            <Input label="Plan Title *" placeholder="e.g. 8-Week Strength Program" value={form.title} onChange={setF('title')} />
            <Input label="Days Per Week" type="number" placeholder="4" value={form.daysPerWeek} onChange={setF('daysPerWeek')} />
            <Input label="Duration (weeks)" type="number" placeholder="8" value={form.duration} onChange={setF('duration')} />
          </div>

          {/* Weekly plan */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-white">Training Days</h4>
              <button onClick={addDay} className="btn-ghost text-xs py-1.5"><Plus size={12} /> Add Day</button>
            </div>

            {form.weeklyPlan.map((dayPlan, di) => (
              <div key={di} className="p-4 rounded-xl space-y-3" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <select className="input-field py-1 text-xs w-32" value={dayPlan.day} onChange={(e) => setDay(di, 'day', e.target.value)}>
                      {DAYS_OF_WEEK.map((d) => <option key={d} value={d}>{d}</option>)}
                    </select>
                    <input className="input-field py-1 text-xs w-40" placeholder="Focus (e.g. Push)" value={dayPlan.focus} onChange={(e) => setDay(di, 'focus', e.target.value)} />
                    <label className="flex items-center gap-1.5 text-xs text-slate-400 cursor-pointer">
                      <input type="checkbox" checked={dayPlan.isRestDay} onChange={(e) => setDay(di, 'isRestDay', e.target.checked)} className="accent-amber-500" />
                      Rest Day
                    </label>
                  </div>
                  <div className="flex gap-2">
                    {!dayPlan.isRestDay && <button onClick={() => addExercise(di)} className="btn-ghost text-xs py-1.5"><Plus size={11} /> Exercise</button>}
                    {form.weeklyPlan.length > 1 && (
                      <button onClick={() => removeDay(di)} className="text-red-500 hover:text-red-400 text-xs flex items-center gap-1"><Trash2 size={11} /> Remove</button>
                    )}
                  </div>
                </div>

                {!dayPlan.isRestDay && dayPlan.exercises?.map((ex, ei) => (
                  <div key={ei} className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.02)' }}>
                    <input className="input-field text-xs py-1 col-span-2 sm:col-span-2" placeholder="Exercise name" value={ex.name} onChange={(e) => setExercise(di, ei, 'name', e.target.value)} />
                    <input className="input-field text-xs py-1" placeholder="Sets" type="number" value={ex.sets} onChange={(e) => setExercise(di, ei, 'sets', e.target.value)} />
                    <input className="input-field text-xs py-1" placeholder="Reps" type="number" value={ex.reps} onChange={(e) => setExercise(di, ei, 'reps', e.target.value)} />
                    <input className="input-field text-xs py-1" placeholder="Weight(kg)" type="number" value={ex.weight} onChange={(e) => setExercise(di, ei, 'weight', e.target.value)} />
                    <select className="input-field text-xs py-1" value={ex.muscleGroup} onChange={(e) => setExercise(di, ei, 'muscleGroup', e.target.value)}>
                      {MUSCLE_GROUPS.map((mg) => <option key={mg} value={mg}>{mg}</option>)}
                    </select>
                    <select className="input-field text-xs py-1" value={ex.difficulty} onChange={(e) => setExercise(di, ei, 'difficulty', e.target.value)}>
                      {DIFFICULTIES.map((d) => <option key={d} value={d}>{d}</option>)}
                    </select>
                    {dayPlan.exercises.length > 1 && (
                      <button onClick={() => removeExercise(di, ei)} className="text-red-500 hover:text-red-400 text-xs flex items-center justify-center"><Trash2 size={11} /></button>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-3 mt-5 pt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <button onClick={() => setModal(false)} className="btn-ghost flex-1">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="btn-primary flex-1">
            {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : editTarget ? 'Update Plan' : 'Create Plan'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
