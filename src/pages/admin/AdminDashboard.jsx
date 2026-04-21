import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useDispatch } from 'react-redux';
import {
  Users, UserCheck, TrendingUp, Crown, ArrowUpRight, Dumbbell,
  Activity, Zap, BarChart3, Calendar
} from 'lucide-react';
import { adminAPI } from '../../services/api';
import StatCard from '../../components/ui/StatCard';
import Card, { CardHeader } from '../../components/ui/Card';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import toast from 'react-hot-toast';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="glass-card px-3 py-2 text-xs">
        <p className="text-slate-400 mb-1">{label}</p>
        {payload.map((p) => (
          <p key={p.name} className="font-semibold" style={{ color: p.color }}>{p.name}: {p.value}</p>
        ))}
      </div>
    );
  }
  return null;
};

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getDashboard()
      .then((r) => setData(r.data.data))
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  const stats = data?.stats || {};
  const monthly = data?.monthlyGrowth || [];

  const statCards = [
    { title: 'Total Trainers', value: stats.trainers ?? '—', icon: UserCheck, color: 'purple', trendValue: `+${stats.newTrainers ?? 0} this month`, trend: 'up' },
    { title: 'Total Customers', value: stats.customers ?? '—', icon: Users, color: 'blue', trendValue: `+${stats.newCustomers ?? 0} this month`, trend: 'up' },
    { title: 'Active Members', value: stats.activeCustomers ?? '—', icon: Activity, color: 'green' },
    { title: 'Subscription', value: stats.gymPlan ? stats.gymPlan.charAt(0).toUpperCase() + stats.gymPlan.slice(1) : '—', icon: Crown, color: 'amber' },
  ];

  if (loading) {
    return (
      <div className="p-6 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="glass-card h-28 animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Welcome banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl p-6"
        style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.25) 0%, rgba(59,130,246,0.15) 100%)', border: '1px solid rgba(139,92,246,0.2)' }}
      >
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-20" style={{ background: 'radial-gradient(circle, #7c3aed, transparent)', transform: 'translate(30%, -30%)' }} />
        <div className="flex items-center justify-between relative z-10">
          <div>
            <h1 className="text-xl font-bold text-white mb-1">Welcome back! 👋</h1>
            <p className="text-slate-400 text-sm">Here's what's happening with your gym today.</p>
          </div>
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(139,92,246,0.2)' }}>
            <Dumbbell size={22} className="text-violet-400" />
          </div>
        </div>
      </motion.div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((card, i) => (
          <StatCard key={card.title} {...card} index={i} />
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Growth chart */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader
              title="Member Growth"
              subtitle="New customers per month"
              icon={TrendingUp}
              action={
                <span className="badge badge-green">
                  <ArrowUpRight size={10} /> Growing
                </span>
              }
            />
            <div style={{ height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthly} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gradPurple" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="month" tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="customers" name="Customers" stroke="#7c3aed" strokeWidth={2} fill="url(#gradPurple)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* Quick stats */}
        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader title="Quick Stats" icon={BarChart3} />
            <div className="space-y-3">
              {[
                { label: 'Trainer Utilization', value: stats.trainers > 0 ? Math.round((stats.customers / (stats.trainers * 20)) * 100) : 0, color: '#7c3aed' },
                { label: 'Member Retention', value: stats.customers > 0 ? Math.round((stats.activeCustomers / stats.customers) * 100) : 0, color: '#3b82f6' },
                { label: 'Plan Completions', value: 72, color: '#10b981' },
              ].map(({ label, value, color }) => (
                <div key={label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-500">{label}</span>
                    <span className="text-white font-semibold">{value}%</span>
                  </div>
                  <div className="h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(value, 100)}%` }}
                      transition={{ duration: 1, delay: 0.3 }}
                      className="h-full rounded-full"
                      style={{ background: color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <CardHeader title="Today's Activity" icon={Calendar} />
            <div className="space-y-2.5">
              {[
                { label: 'Workouts Logged', value: 14, icon: Dumbbell, color: 'text-blue-400' },
                { label: 'Meals Tracked', value: 32, icon: Zap, color: 'text-amber-400' },
                { label: 'New Sign-ups', value: stats.newCustomers ?? 0, icon: Users, color: 'text-green-400' },
              ].map(({ label, value, icon: Icon, color }) => (
                <div key={label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Icon size={14} className={color} />
                    <span className="text-xs text-slate-500">{label}</span>
                  </div>
                  <span className="text-sm font-bold text-white">{value}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
