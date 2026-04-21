import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { trainerAPI } from '../../services/api';
import {
  Users, TrendingUp, UserPlus, Activity, Dumbbell, Utensils, Target,
  ArrowUpRight, ChevronRight, Calendar,Zap 
} from 'lucide-react';
import StatCard from '../../components/ui/StatCard';
import Card, { CardHeader } from '../../components/ui/Card';
import Avatar from '../../components/ui/Avatar';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';

const GOAL_LABEL = { weight_loss: 'Weight Loss', muscle_gain: 'Muscle Gain', maintenance: 'Maintenance', general_fitness: 'General Fitness' };
const GOAL_COLOR = { weight_loss: 'badge-red', muscle_gain: 'badge-blue', maintenance: 'badge-amber', general_fitness: 'badge-green' };

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="glass-card px-3 py-2 text-xs">
        <p className="text-slate-400">{label}</p>
        <p className="font-semibold text-violet-400">{payload[0]?.value} customers</p>
      </div>
    );
  }
  return null;
};

export default function TrainerDashboard() {
  const { user } = useSelector((s) => s.auth);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    trainerAPI.getDashboard()
      .then((r) => setData(r.data.data))
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  const stats = data?.stats || {};
  const monthly = data?.monthlyGrowth || [];
  const recent = data?.recentCustomers || [];

  const statCards = [
    { title: 'My Customers', value: stats.customers ?? '—', icon: Users, color: 'purple', trendValue: `+${stats.newCustomers ?? 0} new`, trend: 'up' },
    { title: 'Active Clients', value: stats.activeCustomers ?? '—', icon: Activity, color: 'green' },
    { title: 'New This Month', value: stats.newCustomers ?? '—', icon: UserPlus, color: 'blue' },
    { title: 'Plans Assigned', value: stats.customers ?? '—', icon: Dumbbell, color: 'cyan' },
  ];

  if (loading) {
    return (
      <div className="p-6 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => <div key={i} className="glass-card h-28 animate-pulse" />)}
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Welcome */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl p-6"
        style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.2) 0%, rgba(6,182,212,0.1) 100%)', border: '1px solid rgba(59,130,246,0.2)' }}
      >
        <div className="absolute top-0 right-0 w-56 h-56 rounded-full opacity-20" style={{ background: 'radial-gradient(circle, #3b82f6, transparent)', transform: 'translate(30%,-30%)' }} />
        <div className="flex items-center justify-between relative z-10">
          <div>
            <h1 className="text-xl font-bold text-white mb-1">Hey, {user?.name?.split(' ')[0]}! 💪</h1>
            <p className="text-slate-400 text-sm">You have <span className="text-white font-semibold">{stats.customers ?? 0} clients</span> to manage today.</p>
          </div>
          <Link to="/trainer/customers" className="btn-ghost text-sm hidden sm:flex">
            View Clients <ArrowUpRight size={13} />
          </Link>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((c, i) => <StatCard key={c.title} {...c} index={i} />)}
      </div>

      {/* Charts + Recent */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Growth Chart */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader title="Client Growth" subtitle="Customers added per month" icon={TrendingUp} />
            <div style={{ height: 200 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthly} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gradBlue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="month" tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="customers" stroke="#3b82f6" strokeWidth={2} fill="url(#gradBlue)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* Quick actions */}
        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader title="Quick Actions" icon={Zap || Target} />
            <div className="flex flex-col gap-2">
              {[
                { label: 'Add New Customer', to: '/trainer/customers', icon: UserPlus, color: 'text-violet-400' },
                { label: 'Create Diet Plan', to: '/trainer/diets', icon: Utensils, color: 'text-amber-400' },
                { label: 'Build Workout', to: '/trainer/workouts', icon: Dumbbell, color: 'text-blue-400' },
                { label: 'View Progress', to: '/trainer/progress', icon: TrendingUp, color: 'text-green-400' },
                { label: 'Attendance', to: '/trainer/attendance', icon: Calendar, color: 'text-cyan-400' },
              ].map(({ label, to, icon: Icon, color }) => (
                <Link
                  key={to}
                  to={to}
                  className="flex items-center justify-between px-3 py-2.5 rounded-xl transition-colors group"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon size={14} className={color} />
                    <span className="text-sm text-slate-400 group-hover:text-white transition-colors">{label}</span>
                  </div>
                  <ChevronRight size={12} className="text-slate-600 group-hover:text-slate-400" />
                </Link>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Recent customers */}
      <Card>
        <CardHeader
          title="Recent Customers"
          icon={Users}
          action={
            <Link to="/trainer/customers" className="text-xs text-violet-400 hover:text-violet-300 flex items-center gap-1">
              View All <ChevronRight size={12} />
            </Link>
          }
        />
        {recent.length === 0 ? (
          <div className="py-8 text-center text-slate-600 text-sm">
            No customers yet. <Link to="/trainer/customers" className="text-violet-400">Add your first →</Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr><th>Customer</th><th>Goal</th><th>Status</th><th>Joined</th></tr>
              </thead>
              <tbody>
                {recent.map((c, i) => (
                  <motion.tr key={c._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}>
                    <td>
                      <div className="flex items-center gap-2.5">
                        <Avatar name={c.name} size="sm" />
                        <div>
                          <p className="text-sm font-semibold text-white">{c.name}</p>
                          <p className="text-xs text-slate-600">{c.email}</p>
                        </div>
                      </div>
                    </td>
                    <td><span className={`badge ${GOAL_COLOR[c.goal] || 'badge-blue'}`}>{GOAL_LABEL[c.goal] || '—'}</span></td>
                    <td><span className={`badge ${c.isActive ? 'badge-green' : 'badge-red'}`}>{c.isActive ? 'Active' : 'Inactive'}</span></td>
                    <td className="text-xs text-slate-600">{new Date(c.createdAt).toLocaleDateString()}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
