import { motion } from 'framer-motion';

export default function Card({ children, className = '', hover = false, padding = true, style }) {
  const base = hover ? 'glass-card-hover' : 'glass-card';
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`${base} ${padding ? 'p-5' : ''} ${className}`}
      style={style}
    >
      {children}
    </motion.div>
  );
}

export function CardHeader({ title, subtitle, action, icon: Icon }) {
  return (
    <div className="flex items-start justify-between mb-5">
      <div>
        <div className="flex items-center gap-2 mb-0.5">
          {Icon && <Icon size={16} className="text-violet-400" />}
          <h3 className="text-base font-semibold text-white">{title}</h3>
        </div>
        {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  );
}
