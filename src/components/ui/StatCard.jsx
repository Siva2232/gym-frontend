import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

const colorMap = {
  purple: {
    icon: 'rgba(139,92,246,0.15)',
    iconText: '#a78bfa',
    glow: 'rgba(139,92,246,0.15)',
    border: 'rgba(139,92,246,0.2)',
  },
  blue: {
    icon: 'rgba(59,130,246,0.15)',
    iconText: '#60a5fa',
    glow: 'rgba(59,130,246,0.15)',
    border: 'rgba(59,130,246,0.2)',
  },
  green: {
    icon: 'rgba(16,185,129,0.15)',
    iconText: '#34d399',
    glow: 'rgba(16,185,129,0.15)',
    border: 'rgba(16,185,129,0.2)',
  },
  amber: {
    icon: 'rgba(245,158,11,0.15)',
    iconText: '#fbbf24',
    glow: 'rgba(245,158,11,0.15)',
    border: 'rgba(245,158,11,0.2)',
  },
  cyan: {
    icon: 'rgba(6,182,212,0.15)',
    iconText: '#22d3ee',
    glow: 'rgba(6,182,212,0.15)',
    border: 'rgba(6,182,212,0.2)',
  },
  red: {
    icon: 'rgba(239,68,68,0.15)',
    iconText: '#f87171',
    glow: 'rgba(239,68,68,0.15)',
    border: 'rgba(239,68,68,0.2)',
  },
};

export default function StatCard({ title, value, subtitle, icon: Icon, color = 'purple', trend, trendValue, index = 0 }) {
  const c = colorMap[color] || colorMap.purple;

  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;
  const trendColor = trend === 'up' ? '#34d399' : trend === 'down' ? '#f87171' : '#94a3b8';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      className="glass-card p-5 relative overflow-hidden"
      style={{ borderTop: `1px solid ${c.border}` }}
    >
      {/* Glow bg */}
      <div
        className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-20 pointer-events-none"
        style={{ background: c.glow, filter: 'blur(40px)', transform: 'translate(30%, -30%)' }}
      />

      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">{title}</p>
          <p className="text-3xl font-bold text-white mb-1">{value ?? '—'}</p>
          {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
        </div>
        {Icon && (
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: c.icon, color: c.iconText }}
          >
            <Icon size={20} />
          </div>
        )}
      </div>

      {trendValue !== undefined && (
        <div className="flex items-center gap-1.5 mt-3 pt-3" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <TrendIcon size={12} style={{ color: trendColor }} />
          <span className="text-xs font-medium" style={{ color: trendColor }}>{trendValue}</span>
          <span className="text-xs text-slate-600">vs last month</span>
        </div>
      )}
    </motion.div>
  );
}
