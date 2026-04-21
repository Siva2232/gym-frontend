import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/slices/authSlice';
import { toggleSidebar } from '../store/slices/uiSlice';
import {
  LayoutDashboard, Users, UserCheck, Dumbbell, Utensils, TrendingUp,
  Bell, Settings, LogOut, ChevronLeft, Zap, Crown, ShieldCheck,
  BarChart3, MessageSquare, Calendar,
} from 'lucide-react';

const NAV_CONFIG = {
  admin: [
    { label: 'Dashboard', icon: LayoutDashboard, to: '/admin' },
    { label: 'Trainers', icon: UserCheck, to: '/admin/trainers' },
    { label: 'Customers', icon: Users, to: '/admin/customers' },
    { label: 'Subscriptions', icon: Crown, to: '/admin/subscription' },
    { label: 'Analytics', icon: BarChart3, to: '/admin/analytics' },
    { label: 'Broadcast', icon: Bell, to: '/admin/broadcast' },
  ],
  trainer: [
    { label: 'Dashboard', icon: LayoutDashboard, to: '/trainer' },
    { label: 'My Customers', icon: Users, to: '/trainer/customers' },
    { label: 'Diet Plans', icon: Utensils, to: '/trainer/diets' },
    { label: 'Workout Plans', icon: Dumbbell, to: '/trainer/workouts' },
    { label: 'Progress', icon: TrendingUp, to: '/trainer/progress' },
    { label: 'Attendance', icon: Calendar, to: '/trainer/attendance' },
    { label: 'Messages', icon: MessageSquare, to: '/trainer/messages' },
  ],
  customer: [
    { label: 'Dashboard', icon: LayoutDashboard, to: '/customer' },
    { label: 'Diet Plan', icon: Utensils, to: '/customer/diet' },
    { label: 'Workout Plan', icon: Dumbbell, to: '/customer/workout' },
    { label: 'My Progress', icon: TrendingUp, to: '/customer/progress' },
    { label: 'Messages', icon: MessageSquare, to: '/customer/messages' },
  ],
};

const ROLE_LABEL = { admin: 'Admin', trainer: 'Trainer', customer: 'Member' };
const ROLE_COLOR = { admin: 'badge-purple', trainer: 'badge-blue', customer: 'badge-green' };
const ROLE_ICON = { admin: ShieldCheck, trainer: Zap, customer: Users };

export default function Sidebar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const { sidebarOpen } = useSelector((s) => s.ui);

  const role = user?.role || 'customer';
  const navItems = NAV_CONFIG[role] || [];
  const RoleIcon = ROLE_ICON[role];

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <motion.aside
      initial={false}
      animate={{ width: sidebarOpen ? 240 : 68 }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="flex-shrink-0 flex flex-col h-full overflow-hidden"
      style={{
        background: 'rgba(10,10,20,0.95)',
        borderRight: '1px solid rgba(255,255,255,0.05)',
      }}
    >
      {/* Logo */}
      <div className="flex items-center justify-between px-4 py-5" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="flex items-center gap-2 overflow-hidden"
            >
              <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                   style={{ background: 'linear-gradient(135deg, #7c3aed, #3b82f6)' }}>
                <Dumbbell size={16} className="text-white" />
              </div>
              <div>
                <span className="font-bold text-sm text-white whitespace-nowrap">GymSaaS</span>
                <p className="text-[10px] text-slate-600 whitespace-nowrap">Management Platform</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        {!sidebarOpen && (
          <div className="w-8 h-8 rounded-xl flex items-center justify-center mx-auto"
               style={{ background: 'linear-gradient(135deg, #7c3aed, #3b82f6)' }}>
            <Dumbbell size={16} className="text-white" />
          </div>
        )}
        {sidebarOpen && (
          <button
            onClick={() => dispatch(toggleSidebar())}
            className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-white/5 transition-colors flex-shrink-0"
          >
            <ChevronLeft size={14} />
          </button>
        )}
      </div>

      {/* User info */}
      {sidebarOpen && (
        <div className="mx-3 mt-3 mb-1 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs text-white flex-shrink-0"
                 style={{ background: 'linear-gradient(135deg, #7c3aed, #a855f7)' }}>
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="overflow-hidden flex-1">
              <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
              <p className="text-[10px] text-slate-600 truncate">{user?.email}</p>
            </div>
            <span className={`badge ${ROLE_COLOR[role]} flex-shrink-0`}>
              {ROLE_LABEL[role]}
            </span>
          </div>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 px-2 py-2 overflow-y-auto no-scrollbar">
        {sidebarOpen && (
          <p className="text-[10px] font-semibold text-slate-600 uppercase tracking-widest px-2 mb-2 mt-1">Menu</p>
        )}
        <div className="flex flex-col gap-0.5">
          {navItems.map(({ label, icon: Icon, to }) => (
            <NavLink
              key={to}
              to={to}
              end={to.split('/').length <= 2}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              title={!sidebarOpen ? label : undefined}
            >
              <Icon size={16} className="flex-shrink-0" />
              <AnimatePresence>
                {sidebarOpen && (
                  <motion.span
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: 'auto' }}
                    exit={{ opacity: 0, width: 0 }}
                    className="whitespace-nowrap overflow-hidden"
                  >
                    {label}
                  </motion.span>
                )}
              </AnimatePresence>
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Bottom actions */}
      <div className="px-2 py-3" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        {!sidebarOpen && (
          <button
            onClick={() => dispatch(toggleSidebar())}
            className="sidebar-link w-full justify-center mb-1"
            title="Expand"
          >
            <ChevronLeft size={16} className="rotate-180" />
          </button>
        )}
        <NavLink
          to={`/${role}/settings`}
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          title={!sidebarOpen ? 'Settings' : undefined}
        >
          <Settings size={16} className="flex-shrink-0" />
          {sidebarOpen && <span>Settings</span>}
        </NavLink>
        <button
          onClick={handleLogout}
          className="sidebar-link w-full text-left mt-0.5"
          style={{ color: '#f87171' }}
        >
          <LogOut size={16} className="flex-shrink-0" />
          {sidebarOpen && <span>Logout</span>}
        </button>
      </div>
    </motion.aside>
  );
}
