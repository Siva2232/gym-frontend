import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { progressAPI, trainerAPI } from '../../services/api';
import { TrendingUp, Scale, ChevronRight, Plus, Users } from 'lucide-react';
import Card, { CardHeader } from '../../components/ui/Card';
import Avatar from '../../components/ui/Avatar';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="glass-card px-3 py-2 text-xs">
        <p className="text-slate-400">{label}</p>
        {payload.map((p) => (
          <p key={p.dataKey} style={{ color: p.color }}>{p.name}: {p.value}</p>
        ))}
      </div>
    );
  }
  return null;
};

export default function CustomerProgress() {
  const [customers, setCustomers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingCust, setLoadingCust] = useState(true);
  const [measureModal, setMeasureModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ weight: '', height: '', bodyFat: '', chest: '', waist: '', hips: '', arms: '', thighs: '' });

  useEffect(() => {
    trainerAPI.getCustomers({ limit: 100 })
      .then((r) => { setCustomers(r.data.data); if (r.data.data.length > 0) setSelected(r.data.data[0]); })
      .catch(() => toast.error('Failed to load customers'))
      .finally(() => setLoadingCust(false));
  }, []);

  useEffect(() => {
    if (!selected) return;
    setLoading(true);
    progressAPI.get(selected._id)
      .then((r) => setProgress(r.data.data))
      .catch(() => setProgress(null))
      .finally(() => setLoading(false));
  }, [selected]);

  const setF = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const handleAddMeasurement = async () => {
    if (!form.weight) return toast.error('Weight is required');
    setSaving(true);
    try {
      await progressAPI.addMeasurement(selected._id, form);
      toast.success('Measurement added!');
      setMeasureModal(false);
      setForm({ weight: '', height: '', bodyFat: '', chest: '', waist: '', hips: '', arms: '', thighs: '' });
      // reload
      const r = await progressAPI.get(selected._id);
      setProgress(r.data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const measurements = progress?.measurements || [];
  const chartData = measurements.slice(-12).map((m) => ({
    date: new Date(m.date).toLocaleDateString('en', { month: 'short', day: 'numeric' }),
    weight: m.weight,
    bmi: m.bmi ? +m.bmi.toFixed(1) : null,
    bodyFat: m.bodyFat || null,
  }));

  const latest = measurements[measurements.length - 1];

  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-xl font-bold text-white">Customer Progress</h1>
        <p className="text-sm text-slate-500 mt-0.5">Track and record measurements for your clients</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Customer list */}
        <div className="lg:col-span-1">
          <Card padding={false}>
            <CardHeader title="Clients" icon={Users} />
            {loadingCust ? (
              <div className="p-3 space-y-2">
                {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-12 rounded-xl glass-card animate-pulse" />)}
              </div>
            ) : (
              <div className="p-2 space-y-1 max-h-96 overflow-y-auto">
                {customers.map((c) => (
                  <button
                    key={c._id}
                    onClick={() => setSelected(c)}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl transition-all text-left"
                    style={{
                      background: selected?._id === c._id ? 'rgba(139,92,246,0.12)' : 'transparent',
                      border: `1px solid ${selected?._id === c._id ? 'rgba(139,92,246,0.25)' : 'transparent'}`,
                    }}
                  >
                    <Avatar name={c.name} size="xs" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-white truncate">{c.name}</p>
                      <p className="text-xs text-slate-600 truncate">{c.email}</p>
                    </div>
                    {selected?._id === c._id && <ChevronRight size={11} className="text-violet-400 flex-shrink-0" />}
                  </button>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Progress details */}
        <div className="lg:col-span-3 space-y-4">
          {!selected ? (
            <Card><div className="py-12 text-center text-slate-600">Select a customer to view progress</div></Card>
          ) : loading ? (
            <div className="space-y-4">
              {Array.from({ length: 2 }).map((_, i) => <div key={i} className="glass-card h-40 animate-pulse" />)}
            </div>
          ) : (
            <>
              {/* Selected customer info */}
              <motion.div
                key={selected._id}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                className="glass-card p-4 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <Avatar name={selected.name} size="md" />
                  <div>
                    <p className="font-semibold text-white">{selected.name}</p>
                    <p className="text-xs text-slate-500">{measurements.length} measurements recorded</p>
                  </div>
                </div>
                <button onClick={() => setMeasureModal(true)} className="btn-primary text-sm">
                  <Plus size={14} /> Add Measurement
                </button>
              </motion.div>

              {/* Latest stats */}
              {latest && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: 'Weight', value: `${latest.weight} kg`, color: 'text-violet-400' },
                    { label: 'BMI', value: latest.bmi ? latest.bmi.toFixed(1) : '—', color: 'text-blue-400' },
                    { label: 'Body Fat', value: latest.bodyFat ? `${latest.bodyFat}%` : '—', color: 'text-amber-400' },
                    { label: 'Waist', value: latest.waist ? `${latest.waist}cm` : '—', color: 'text-green-400' },
                  ].map(({ label, value, color }) => (
                    <div key={label} className="glass-card p-4 text-center">
                      <p className="text-xs text-slate-500 mb-1">{label}</p>
                      <p className={`text-xl font-bold ${color}`}>{value}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Weight chart */}
              {chartData.length > 0 ? (
                <Card>
                  <CardHeader title="Weight & BMI Trend" subtitle="Last 12 measurements" icon={TrendingUp} />
                  <div style={{ height: 200 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="gradW" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id="gradBMI" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                        <XAxis dataKey="date" tick={{ fill: '#475569', fontSize: 10 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: '#475569', fontSize: 10 }} axisLine={false} tickLine={false} />
                        <Tooltip content={<CustomTooltip />} />
                        <Area type="monotone" dataKey="weight" name="Weight (kg)" stroke="#7c3aed" strokeWidth={2} fill="url(#gradW)" />
                        <Area type="monotone" dataKey="bmi" name="BMI" stroke="#3b82f6" strokeWidth={2} fill="url(#gradBMI)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              ) : (
                <Card>
                  <div className="py-12 text-center">
                    <Scale size={40} className="text-slate-700 mx-auto mb-3" />
                    <p className="text-slate-500">No measurements recorded yet</p>
                    <button onClick={() => setMeasureModal(true)} className="btn-primary mt-4">
                      <Plus size={14} /> Add First Measurement
                    </button>
                  </div>
                </Card>
              )}
            </>
          )}
        </div>
      </div>

      {/* Add measurement modal */}
      <Modal isOpen={measureModal} onClose={() => setMeasureModal(false)} title="Add Measurement" size="lg">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Input label="Weight (kg) *" type="number" placeholder="72.5" value={form.weight} onChange={setF('weight')} />
          <Input label="Height (cm)" type="number" placeholder="175" value={form.height} onChange={setF('height')} />
          <Input label="Body Fat (%)" type="number" placeholder="18" value={form.bodyFat} onChange={setF('bodyFat')} />
          <Input label="Chest (cm)" type="number" placeholder="95" value={form.chest} onChange={setF('chest')} />
          <Input label="Waist (cm)" type="number" placeholder="82" value={form.waist} onChange={setF('waist')} />
          <Input label="Hips (cm)" type="number" placeholder="96" value={form.hips} onChange={setF('hips')} />
          <Input label="Arms (cm)" type="number" placeholder="36" value={form.arms} onChange={setF('arms')} />
          <Input label="Thighs (cm)" type="number" placeholder="58" value={form.thighs} onChange={setF('thighs')} />
        </div>
        <div className="flex gap-3 mt-5">
          <button onClick={() => setMeasureModal(false)} className="btn-ghost flex-1">Cancel</button>
          <button onClick={handleAddMeasurement} disabled={saving} className="btn-primary flex-1">
            {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Save Measurement'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
