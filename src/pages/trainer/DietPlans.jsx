import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { dietAPI, trainerAPI } from '../../services/api';
import { Utensils, Plus, Edit, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Card, { CardHeader } from '../../components/ui/Card';
import Avatar from '../../components/ui/Avatar';
import toast from 'react-hot-toast';
import { useSearchParams } from 'react-router-dom';

const MEAL_TYPES = ['breakfast', 'morning_snack', 'lunch', 'evening_snack', 'dinner', 'post_workout'];
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const emptyMeal = () => ({ mealType: 'breakfast', time: '08:00', foods: [{ name: '', calories: '', protein: '', carbs: '', fat: '', quantity: '' }] });
const emptyPlan = () => ({ day: 'Monday', meals: [emptyMeal()] });

export default function DietPlans() {
  const [diets, setDiets] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [expanded, setExpanded] = useState(null);
  const [searchParams] = useSearchParams();
  const [deleteId, setDeleteId] = useState(null);

  const defaultCustomer = searchParams.get('customerId') || '';

  const [form, setForm] = useState({
    customerId: defaultCustomer,
    title: '',
    description: '',
    weeklyPlan: [emptyPlan()],
    waterIntake: 2500,
    totalCalories: '',
  });

  const load = () => {
    setLoading(true);
    Promise.all([
      dietAPI.getByTrainer(),
      trainerAPI.getCustomers({ limit: 100 }),
    ])
      .then(([d, c]) => { setDiets(d.data.data); setCustomers(c.data.data); })
      .catch(() => toast.error('Failed to load diet plans'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditTarget(null);
    setForm({ customerId: defaultCustomer, title: '', description: '', weeklyPlan: [emptyPlan()], waterIntake: 2500, totalCalories: '' });
    setModal(true);
  };

  const openEdit = (d) => {
    setEditTarget(d);
    setForm({
      customerId: d.customerId?._id || d.customerId,
      title: d.title || '',
      description: d.description || '',
      weeklyPlan: d.weeklyPlan?.length ? d.weeklyPlan : [emptyPlan()],
      waterIntake: d.waterIntake || 2500,
      totalCalories: d.totalCalories || '',
    });
    setModal(true);
  };

  const setF = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const addDay = () => setForm((p) => ({ ...p, weeklyPlan: [...p.weeklyPlan, emptyPlan()] }));
  const removeDay = (i) => setForm((p) => ({ ...p, weeklyPlan: p.weeklyPlan.filter((_, idx) => idx !== i) }));

  const addMeal = (di) => setForm((p) => {
    const wp = [...p.weeklyPlan];
    wp[di] = { ...wp[di], meals: [...(wp[di].meals || []), emptyMeal()] };
    return { ...p, weeklyPlan: wp };
  });

  const removeMeal = (di, mi) => setForm((p) => {
    const wp = [...p.weeklyPlan];
    wp[di] = { ...wp[di], meals: wp[di].meals.filter((_, i) => i !== mi) };
    return { ...p, weeklyPlan: wp };
  });

  const setMeal = (di, mi, k, v) => setForm((p) => {
    const wp = [...p.weeklyPlan];
    const meals = [...wp[di].meals];
    meals[mi] = { ...meals[mi], [k]: v };
    wp[di] = { ...wp[di], meals };
    return { ...p, weeklyPlan: wp };
  });

  const addFood = (di, mi) => setForm((p) => {
    const wp = [...p.weeklyPlan];
    const meals = [...wp[di].meals];
    meals[mi] = { ...meals[mi], foods: [...(meals[mi].foods || []), { name: '', calories: '', protein: '', carbs: '', fat: '', quantity: '' }] };
    wp[di] = { ...wp[di], meals };
    return { ...p, weeklyPlan: wp };
  });

  const setFood = (di, mi, fi, k, v) => setForm((p) => {
    const wp = [...p.weeklyPlan];
    const meals = [...wp[di].meals];
    const foods = [...(meals[mi].foods || [])];
    foods[fi] = { ...foods[fi], [k]: v };
    meals[mi] = { ...meals[mi], foods };
    wp[di] = { ...wp[di], meals };
    return { ...p, weeklyPlan: wp };
  });

  const setDay = (di, v) => setForm((p) => {
    const wp = [...p.weeklyPlan];
    wp[di] = { ...wp[di], day: v };
    return { ...p, weeklyPlan: wp };
  });

  const handleSave = async () => {
    if (!form.customerId || !form.title) return toast.error('Customer and title required');
    setSaving(true);
    try {
      if (editTarget) {
        await dietAPI.update(editTarget._id, form);
        toast.success('Diet plan updated!');
      } else {
        await dietAPI.create(form);
        toast.success('Diet plan created!');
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
      await dietAPI.delete(id);
      toast.success('Diet plan deleted');
      setDeleteId(null);
      load();
    } catch {
      toast.error('Delete failed');
    }
  };

  const customerName = (id) => customers.find((c) => c._id === id)?.name || '—';

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Diet Plans</h1>
          <p className="text-sm text-slate-500 mt-0.5">Create and manage nutrition plans for customers</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus size={15} /> Create Plan
        </button>
      </div>

      {loading ? (
        <div className="grid gap-4">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="glass-card h-24 animate-pulse" />)}
        </div>
      ) : diets.length === 0 ? (
        <Card>
          <div className="py-14 text-center">
            <Utensils size={48} className="text-slate-700 mx-auto mb-4" />
            <p className="text-slate-400 font-semibold">No diet plans yet</p>
            <button onClick={openCreate} className="btn-primary mt-4">
              <Plus size={14} /> Create First Plan
            </button>
          </div>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {diets.map((d, i) => {
            const cust = customers.find((c) => c._id === (d.customerId?._id || d.customerId));
            const open = expanded === d._id;
            return (
              <motion.div
                key={d._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="glass-card"
              >
                <div className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3">
                    {cust ? <Avatar name={cust.name} size="sm" /> : <div className="w-8 h-8 rounded-full bg-slate-700" />}
                    <div>
                      <p className="text-white font-semibold text-sm">{d.title}</p>
                      <p className="text-xs text-slate-500">{cust?.name || '—'} • {d.weeklyPlan?.length || 0} days • {d.totalDailyCalories || d.totalCalories || '—'} kcal</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => openEdit(d)} className="p-1.5 rounded-lg hover:bg-white/5 text-slate-500 hover:text-violet-400 transition-colors">
                      <Edit size={13} />
                    </button>
                    <button onClick={() => setDeleteId(d._id)} className="p-1.5 rounded-lg hover:bg-white/5 text-slate-500 hover:text-red-400 transition-colors">
                      <Trash2 size={13} />
                    </button>
                    <button onClick={() => setExpanded(open ? null : d._id)} className="p-1.5 rounded-lg hover:bg-white/5 text-slate-500 transition-colors">
                      {open ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                    </button>
                  </div>
                </div>
                {open && (
                  <div className="border-t px-4 py-3 space-y-2" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
                    {d.weeklyPlan?.map((day, di) => (
                      <div key={di} className="p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.02)' }}>
                        <p className="text-xs font-bold text-violet-400 mb-2">{day.day}</p>
                        {day.meals?.map((meal, mi) => (
                          <div key={mi} className="mb-1">
                            <p className="text-xs text-slate-400 capitalize font-medium">{meal.mealType?.replace('_', ' ')} • {meal.time}</p>
                            <ul className="ml-3 mt-0.5 space-y-0.5">
                              {meal.foods?.map((f, fi) => (
                                <li key={fi} className="text-xs text-slate-500">
                                  {f.name} — {f.calories}kcal {f.protein ? `/ P:${f.protein}g` : ''}
                                </li>
                              ))}
                            </ul>
                          </div>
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

      {/* Delete confirm */}
      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Diet Plan" size="sm">
        <p className="text-slate-400 text-sm mb-5">This will permanently delete the diet plan. This cannot be undone.</p>
        <div className="flex gap-3">
          <button onClick={() => setDeleteId(null)} className="btn-ghost flex-1">Cancel</button>
          <button onClick={() => handleDelete(deleteId)} className="btn-danger flex-1">Delete</button>
        </div>
      </Modal>

      {/* Create/Edit Modal */}
      <Modal isOpen={modal} onClose={() => setModal(false)} title={editTarget ? 'Edit Diet Plan' : 'Create Diet Plan'} size="xl">
        <div className="flex flex-col gap-5 max-h-[70vh] overflow-y-auto pr-1">
          {/* Basic info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-slate-300 block mb-1.5">Customer *</label>
              <select className="input-field" value={form.customerId} onChange={setF('customerId')}>
                <option value="">— Select Customer —</option>
                {customers.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            <Input label="Plan Title *" placeholder="e.g. Muscle Gain Phase 1" value={form.title} onChange={setF('title')} />
            <Input label="Daily Water (ml)" type="number" placeholder="2500" value={form.waterIntake} onChange={setF('waterIntake')} />
            <Input label="Target Calories" type="number" placeholder="2200" value={form.totalCalories} onChange={setF('totalCalories')} />
          </div>

          {/* Weekly plan */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-white">Weekly Meal Plan</h4>
              <button onClick={addDay} className="btn-ghost text-xs py-1.5">
                <Plus size={12} /> Add Day
              </button>
            </div>

            {form.weeklyPlan.map((dayPlan, di) => (
              <div key={di} className="p-4 rounded-xl space-y-3" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <select
                      className="input-field py-1 text-xs w-36"
                      value={dayPlan.day}
                      onChange={(e) => setDay(di, e.target.value)}
                    >
                      {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => addMeal(di)} className="btn-ghost text-xs py-1.5">
                      <Plus size={11} /> Add Meal
                    </button>
                    {form.weeklyPlan.length > 1 && (
                      <button onClick={() => removeDay(di)} className="text-red-500 hover:text-red-400 text-xs flex items-center gap-1">
                        <Trash2 size={11} /> Remove
                      </button>
                    )}
                  </div>
                </div>

                {dayPlan.meals?.map((meal, mi) => (
                  <div key={mi} className="p-3 rounded-lg space-y-2" style={{ background: 'rgba(255,255,255,0.02)' }}>
                    <div className="flex items-center justify-between">
                      <div className="flex gap-2">
                        <select
                          className="input-field py-1 text-xs w-40"
                          value={meal.mealType}
                          onChange={(e) => setMeal(di, mi, 'mealType', e.target.value)}
                        >
                          {MEAL_TYPES.map((t) => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}
                        </select>
                        <input
                          type="time"
                          className="input-field py-1 text-xs w-28"
                          value={meal.time}
                          onChange={(e) => setMeal(di, mi, 'time', e.target.value)}
                        />
                      </div>
                      <div className="flex gap-1">
                        <button onClick={() => addFood(di, mi)} className="text-xs text-violet-400 hover:text-violet-300 flex items-center gap-1">
                          <Plus size={10} /> Food
                        </button>
                        {dayPlan.meals.length > 1 && (
                          <button onClick={() => removeMeal(di, mi)} className="ml-2 text-xs text-red-500 hover:text-red-400">
                            <Trash2 size={11} />
                          </button>
                        )}
                      </div>
                    </div>

                    {meal.foods?.map((food, fi) => (
                      <div key={fi} className="grid grid-cols-6 gap-1.5">
                        <input className="input-field text-xs py-1 col-span-2" placeholder="Food name" value={food.name} onChange={(e) => setFood(di, mi, fi, 'name', e.target.value)} />
                        <input className="input-field text-xs py-1" placeholder="kcal" type="number" value={food.calories} onChange={(e) => setFood(di, mi, fi, 'calories', e.target.value)} />
                        <input className="input-field text-xs py-1" placeholder="P(g)" type="number" value={food.protein} onChange={(e) => setFood(di, mi, fi, 'protein', e.target.value)} />
                        <input className="input-field text-xs py-1" placeholder="C(g)" type="number" value={food.carbs} onChange={(e) => setFood(di, mi, fi, 'carbs', e.target.value)} />
                        <input className="input-field text-xs py-1" placeholder="F(g)" type="number" value={food.fat} onChange={(e) => setFood(di, mi, fi, 'fat', e.target.value)} />
                      </div>
                    ))}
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
