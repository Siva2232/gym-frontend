import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { loginUser, registerGym, clearError } from '../store/slices/authSlice';
import { Eye, EyeOff, Dumbbell, Zap, Shield, Users, LogIn, Building2 } from 'lucide-react';
import Input from '../components/ui/Input';
import toast from 'react-hot-toast';

const ROLE_HOME = { admin: '/admin', trainer: '/trainer', customer: '/customer' };

const features = [
  { icon: Zap, label: 'Smart Diet Plans', desc: 'AI-powered meal scheduling' },
  { icon: Dumbbell, label: 'Workout Builder', desc: 'Custom exercise programs' },
  { icon: Users, label: 'Multi-Tenant SaaS', desc: 'Manage multiple gyms' },
  { icon: Shield, label: 'Role-Based Access', desc: 'Admin, Trainer, Customer' },
];

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((s) => s.auth);

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [showPass, setShowPass] = useState(false);
  const [form, setForm] = useState({ email: '', password: '', name: '', gymName: '' });

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(clearError());

    if (mode === 'login') {
      const result = await dispatch(loginUser({ email: form.email, password: form.password }));
      if (loginUser.fulfilled.match(result)) {
        const role = result.payload.user.role;
        toast.success(`Welcome back, ${result.payload.user.name}!`);
        navigate(ROLE_HOME[role] || '/admin');
      } else {
        toast.error(result.payload || 'Login failed');
      }
    } else {
      if (!form.name || !form.gymName) return toast.error('All fields are required');
      const result = await dispatch(registerGym({ name: form.name, email: form.email, password: form.password, gymName: form.gymName }));
      if (registerGym.fulfilled.match(result)) {
        toast.success('Gym registered successfully!');
        navigate('/admin');
      } else {
        toast.error(result.payload || 'Registration failed');
      }
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: '#050508' }}>
      {/* Left - Form */}
      <div className="flex-1 flex flex-col justify-center items-center px-6 py-12 lg:px-12 max-w-lg mx-auto lg:mx-0">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10 text-center"
        >
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
               style={{ background: 'linear-gradient(135deg, #7c3aed, #3b82f6)' }}>
            <Dumbbell size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">GymSaaS</h1>
          <p className="text-sm text-slate-500 mt-1">Fitness Management Platform</p>
        </motion.div>

        {/* Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card w-full p-7"
        >
          {/* Toggle */}
          <div className="flex rounded-xl mb-6 p-1" style={{ background: 'rgba(255,255,255,0.04)' }}>
            {['login', 'register'].map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); dispatch(clearError()); }}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all duration-200 capitalize ${
                  mode === m ? 'text-white' : 'text-slate-500'
                }`}
                style={mode === m ? { background: 'linear-gradient(135deg, #7c3aed, #3b82f6)' } : {}}
              >
                {m === 'login' ? 'Sign In' : 'Register Gym'}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.form
              key={mode}
              initial={{ opacity: 0, x: mode === 'login' ? -10 : 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onSubmit={handleSubmit}
              className="flex flex-col gap-4"
            >
              <AnimatePresence>
                {mode === 'register' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex flex-col gap-4 overflow-hidden"
                  >
                    <Input
                      label="Full Name"
                      placeholder="John Smith"
                      value={form.name}
                      onChange={set('name')}
                      icon={Users}
                      required
                    />
                    <Input
                      label="Gym / Business Name"
                      placeholder="FitZone Elite"
                      value={form.gymName}
                      onChange={set('gymName')}
                      icon={Building2}
                      required
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              <Input
                label="Email Address"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={set('email')}
                required
              />

              <div>
                <Input
                  label="Password"
                  type={showPass ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={set('password')}
                  required
                  suffix={
                    <button type="button" onClick={() => setShowPass(!showPass)} className="text-slate-500 hover:text-white">
                      {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  }
                />
              </div>

              {error && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-sm text-red-400 text-center py-2 px-3 rounded-lg"
                  style={{ background: 'rgba(239,68,68,0.1)' }}
                >
                  {error}
                </motion.p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full mt-1"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <LogIn size={15} />
                    {mode === 'login' ? 'Sign In' : 'Create Account'}
                  </>
                )}
              </button>
            </motion.form>
          </AnimatePresence>
        </motion.div>

        {/* Demo credentials */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-6 p-4 rounded-xl w-full text-xs text-slate-500"
          style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}
        >
          <p className="font-semibold text-slate-400 mb-2">Demo Credentials</p>
          <div className="flex flex-col gap-1">
            <span>Admin: <span className="text-slate-300">admin@demo.com / admin123</span></span>
            <span>Trainer: <span className="text-slate-300">trainer@demo.com / trainer123</span></span>
            <span>Customer: <span className="text-slate-300">customer@demo.com / customer123</span></span>
          </div>
        </motion.div>
      </div>

      {/* Right - Hero panel */}
      <div className="hidden lg:flex flex-1 flex-col justify-center items-start p-16 relative overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-mesh opacity-70" />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.08) 0%, rgba(59,130,246,0.05) 100%)' }} />
        <div className="absolute top-20 right-20 w-72 h-72 rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #7c3aed, transparent)' }} />
        <div className="absolute bottom-20 left-20 w-64 h-64 rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #3b82f6, transparent)' }} />

        <div className="relative z-10">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <p className="badge badge-purple mb-4">SaaS Platform</p>
            <h2 className="text-4xl font-bold text-white leading-tight mb-4">
              The Future of<br />
              <span className="gradient-text">Gym Management</span>
            </h2>
            <p className="text-slate-400 text-lg mb-10 max-w-md">
              One platform for gym owners, trainers, and members. Manage everything from diet plans to progress tracking.
            </p>

            <div className="grid grid-cols-2 gap-3 max-w-md">
              {features.map(({ icon: Icon, label, desc }, i) => (
                <motion.div
                  key={label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + i * 0.08 }}
                  className="glass-card p-4"
                >
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center mb-2"
                       style={{ background: 'rgba(139,92,246,0.15)' }}>
                    <Icon size={16} className="text-violet-400" />
                  </div>
                  <p className="text-sm font-semibold text-white">{label}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
