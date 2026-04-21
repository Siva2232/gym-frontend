import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { adminAPI } from '../../services/api';
import { Crown, Check, Zap, Shield, Star, ArrowRight } from 'lucide-react';
import Card, { CardHeader } from '../../components/ui/Card';
import toast from 'react-hot-toast';

const PLANS = [
  {
    id: 'basic',
    name: 'Basic',
    price: 29,
    color: 'blue',
    icon: Zap,
    gradient: 'from-blue-600 to-cyan-600',
    border: 'rgba(59,130,246,0.3)',
    features: ['3 Trainers', '15 Customers/Trainer', 'Basic Analytics', 'Diet & Workout Plans', 'Progress Tracking'],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 79,
    color: 'purple',
    icon: Star,
    gradient: 'from-violet-600 to-purple-600',
    border: 'rgba(139,92,246,0.4)',
    popular: true,
    features: ['10 Trainers', '50 Customers/Trainer', 'Advanced Analytics', 'Custom Branding', 'Video Uploads', 'Chat Support', 'Priority Support'],
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 199,
    color: 'amber',
    icon: Crown,
    gradient: 'from-amber-500 to-orange-600',
    border: 'rgba(245,158,11,0.3)',
    features: ['Unlimited Trainers', 'Unlimited Customers', 'AI Recommendations', 'White Label', 'API Access', 'Dedicated Support'],
  },
];

export default function SubscriptionManagement() {
  const [current, setCurrent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState(null);

  useEffect(() => {
    adminAPI.getSubscription()
      .then((r) => setCurrent(r.data.data))
      .catch(() => toast.error('Failed to load subscription'))
      .finally(() => setLoading(false));
  }, []);

  const handleUpgrade = async (planId) => {
    setUpgrading(planId);
    try {
      await adminAPI.updateSubscription({ plan: planId });
      toast.success(`Upgraded to ${planId.charAt(0).toUpperCase() + planId.slice(1)} plan!`);
      const r = await adminAPI.getSubscription();
      setCurrent(r.data.data);
    } catch {
      toast.error('Upgrade failed');
    } finally {
      setUpgrading(null);
    }
  };

  const currentPlan = current?.subscription?.plan || 'basic';

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">Subscription Plans</h1>
        <p className="text-sm text-slate-500 mt-0.5">Manage your gym's subscription and feature access</p>
      </div>

      {/* Current plan banner */}
      {!loading && current?.subscription && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-2xl p-5"
          style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.2) 0%, rgba(59,130,246,0.1) 100%)', border: '1px solid rgba(139,92,246,0.25)' }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(139,92,246,0.2)' }}>
                <Crown size={18} className="text-violet-400" />
              </div>
              <div>
                <p className="text-white font-semibold">Current Plan: <span className="gradient-text capitalize">{currentPlan}</span></p>
                <p className="text-xs text-slate-500 mt-0.5">Status: <span className="text-green-400 capitalize">{current.subscription.status}</span></p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-slate-400 text-xs">Gym</p>
              <p className="text-white font-semibold">{current.gym?.name}</p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Plan cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {PLANS.map((plan, i) => {
          const Icon = plan.icon;
          const isCurrent = currentPlan === plan.id;
          return (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="relative glass-card p-6 flex flex-col"
              style={{
                border: `1px solid ${isCurrent ? plan.border : 'rgba(255,255,255,0.06)'}`,
                boxShadow: isCurrent ? `0 0 30px ${plan.border}` : 'none',
              }}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 badge badge-purple px-3 py-1 text-xs font-bold">
                  Most Popular
                </div>
              )}
              {isCurrent && (
                <div className="absolute -top-3 right-4 badge badge-green px-3 py-1 text-xs font-bold">
                  Current Plan
                </div>
              )}

              <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 bg-gradient-to-br ${plan.gradient}`}>
                <Icon size={20} className="text-white" />
              </div>

              <h3 className="text-xl font-bold text-white mb-1">{plan.name}</h3>
              <div className="flex items-baseline gap-1 mb-5">
                <span className="text-3xl font-bold text-white">${plan.price}</span>
                <span className="text-slate-500 text-sm">/month</span>
              </div>

              <ul className="flex-1 space-y-2.5 mb-6">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-slate-400">
                    <div className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0"
                         style={{ background: `rgba(${plan.color === 'purple' ? '139,92,246' : plan.color === 'blue' ? '59,130,246' : '245,158,11'},0.2)` }}>
                      <Check size={9} className={plan.color === 'purple' ? 'text-violet-400' : plan.color === 'blue' ? 'text-blue-400' : 'text-amber-400'} />
                    </div>
                    {f}
                  </li>
                ))}
              </ul>

              <button
                onClick={() => !isCurrent && handleUpgrade(plan.id)}
                disabled={isCurrent || upgrading === plan.id}
                className={isCurrent ? 'btn-ghost w-full cursor-default opacity-60' : 'btn-primary w-full'}
                style={!isCurrent ? { background: `linear-gradient(135deg, ${plan.gradient.replace('from-', '').split(' to-').map(c => ({ 'violet-600': '#7c3aed', 'purple-600': '#9333ea', 'blue-600': '#2563eb', 'cyan-600': '#0891b2', 'amber-500': '#f59e0b', 'orange-600': '#ea580c' })[c] || '#7c3aed').join(', ')})` } : {}}
              >
                {upgrading === plan.id ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : isCurrent ? (
                  'Current Plan'
                ) : (
                  <>Upgrade to {plan.name} <ArrowRight size={14} /></>
                )}
              </button>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
