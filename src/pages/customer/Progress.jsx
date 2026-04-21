import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { progressAPI } from '../../services/api';
import { TrendingUp, Scale, Target, Activity, Calendar } from 'lucide-react';
import Card, { CardHeader } from '../../components/ui/Card';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import toast from 'react-hot-toast';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="glass-card px-3 py-2 text-xs space-y-1">
        <p className="text-slate-400">{label}</p>
        {payload.map((p) => (
          <p key={p.dataKey} style={{ color: p.color }}>{p.name}: <span className="font-semibold">{p.value}</span></p>
        ))}
      </div>
    );
  }
  return null;
};

const BMI_CATEGORY = (bmi) => {
  if (!bmi) return { label: '—', color: 'text-slate-500' };
  if (bmi < 18.5) return { label: 'Underweight', color: 'text-blue-400' };
  if (bmi < 25) return { label: 'Normal', color: 'text-green-400' };
  if (bmi < 30) return { label: 'Overweight', color: 'text-amber-400' };
  return { label: 'Obese', color: 'text-red-400' };
};

export default function Progress() {
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    progressAPI.getMyProgress()
      .then((r) => setProgress(r.data.data))
      .catch(() => toast.error('Failed to load progress'))
      .finally(() => setLoading(false));
  }, []);

  const measurements = progress?.measurements || [];
  const attendanceLogs = progress?.attendanceLog || [];

  const chartData = measurements.slice(-16).map((m) => ({
    date: new Date(m.date).toLocaleDateString('en', { month: 'short', day: 'numeric' }),
    weight: m.weight,
    bmi: m.bmi ? +m.bmi.toFixed(1) : null,
    bodyFat: m.bodyFat || null,
  }));

  const measureChartData = measurements.slice(-8).map((m) => ({
    date: new Date(m.date).toLocaleDateString('en', { month: 'short', day: 'numeric' }),
    chest: m.chest || 0,
    waist: m.waist || 0,
    hips: m.hips || 0,
  }));

  const latest = measurements[measurements.length - 1];
  const previous = measurements[measurements.length - 2];
  const weightChange = latest && previous ? +(latest.weight - previous.weight).toFixed(1) : null;
  const bmiCategory = BMI_CATEGORY(latest?.bmi);

  const presentCount = attendanceLogs.filter((a) => a.status === 'present').length;
  const totalDays = attendanceLogs.length;
  const attendanceRate = totalDays ? Math.round((presentCount / totalDays) * 100) : 0;

  if (loading) return (
    <div className="p-6 space-y-4">
      {Array.from({ length: 3 }).map((_, i) => <div key={i} className="glass-card h-40 animate-pulse" />)}
    </div>
  );

  if (!progress || measurements.length === 0) return (
    <div className="p-6">
      <Card>
        <div className="py-14 text-center">
          <TrendingUp size={48} className="text-slate-700 mx-auto mb-4" />
          <p className="text-slate-400 font-semibold">No progress data yet</p>
          <p className="text-slate-600 text-sm mt-1">Your trainer will add your measurements</p>
        </div>
      </Card>
    </div>
  );

  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-xl font-bold text-white">My Progress</h1>
        <p className="text-sm text-slate-500 mt-0.5">Track your fitness journey over time</p>
      </div>

      {/* Latest stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          {
            label: 'Current Weight',
            value: latest ? `${latest.weight} kg` : '—',
            sub: weightChange !== null ? (weightChange >= 0 ? `+${weightChange} kg` : `${weightChange} kg`) : null,
            subColor: weightChange > 0 ? 'text-red-400' : 'text-green-400',
            icon: Scale,
            color: 'text-violet-400',
            bg: 'rgba(124,58,237,0.1)',
          },
          {
            label: 'BMI',
            value: latest?.bmi ? latest.bmi.toFixed(1) : '—',
            sub: bmiCategory.label,
            subColor: bmiCategory.color,
            icon: Activity,
            color: 'text-blue-400',
            bg: 'rgba(59,130,246,0.1)',
          },
          {
            label: 'Body Fat',
            value: latest?.bodyFat ? `${latest.bodyFat}%` : '—',
            sub: null,
            icon: Target,
            color: 'text-amber-400',
            bg: 'rgba(245,158,11,0.1)',
          },
          {
            label: 'Attendance',
            value: `${attendanceRate}%`,
            sub: `${presentCount}/${totalDays} days`,
            subColor: 'text-slate-500',
            icon: Calendar,
            color: 'text-green-400',
            bg: 'rgba(34,197,94,0.1)',
          },
        ].map(({ label, value, sub, subColor, icon: Icon, color, bg }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            className="glass-card p-4"
          >
            <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: bg }}>
              <Icon size={16} className={color} />
            </div>
            <p className={`text-xl font-bold ${color}`}>{value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{label}</p>
            {sub && <p className={`text-xs mt-0.5 font-medium ${subColor}`}>{sub}</p>}
          </motion.div>
        ))}
      </div>

      {/* Weight & BMI chart */}
      {chartData.length > 1 && (
        <Card>
          <CardHeader title="Weight & BMI Trend" subtitle={`${measurements.length} measurements`} icon={TrendingUp} />
          <div style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="gW" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gBMI" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="date" tick={{ fill: '#475569', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#475569', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend formatter={(v) => <span className="text-xs text-slate-400">{v}</span>} />
                <Area type="monotone" dataKey="weight" name="Weight (kg)" stroke="#7c3aed" strokeWidth={2} fill="url(#gW)" />
                <Area type="monotone" dataKey="bmi" name="BMI" stroke="#3b82f6" strokeWidth={2} fill="url(#gBMI)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      {/* Body measurements chart */}
      {measureChartData.some((d) => d.chest || d.waist || d.hips) && (
        <Card>
          <CardHeader title="Body Measurements" subtitle="Chest / Waist / Hips (cm)" icon={Activity} />
          <div style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={measureChartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="date" tick={{ fill: '#475569', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#475569', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend formatter={(v) => <span className="text-xs text-slate-400 capitalize">{v}</span>} />
                <Bar dataKey="chest" fill="#7c3aed" radius={[3, 3, 0, 0]} />
                <Bar dataKey="waist" fill="#3b82f6" radius={[3, 3, 0, 0]} />
                <Bar dataKey="hips" fill="#06b6d4" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      {/* Measurement history */}
      <Card padding={false}>
        <CardHeader title="Measurement History" subtitle="All recorded measurements" icon={Scale} />
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th><th>Weight</th><th>BMI</th><th>Body Fat</th><th>Waist</th><th>Chest</th>
              </tr>
            </thead>
            <tbody>
              {[...measurements].reverse().map((m, i) => (
                <tr key={i}>
                  <td className="text-slate-400 text-xs">{new Date(m.date).toLocaleDateString()}</td>
                  <td className="font-semibold text-white">{m.weight} kg</td>
                  <td className={BMI_CATEGORY(m.bmi).color}>{m.bmi ? m.bmi.toFixed(1) : '—'}</td>
                  <td>{m.bodyFat ? `${m.bodyFat}%` : '—'}</td>
                  <td>{m.waist ? `${m.waist}cm` : '—'}</td>
                  <td>{m.chest ? `${m.chest}cm` : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
