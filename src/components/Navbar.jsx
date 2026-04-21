import { useSelector, useDispatch } from 'react-redux';
import { toggleSidebar } from '../store/slices/uiSlice';
import { Menu, Search } from 'lucide-react';
import NotificationBell from './NotificationBell';
import Avatar from './ui/Avatar';

const ROLE_HOME = { admin: 'Admin Panel', trainer: 'Trainer Panel', customer: 'Member Portal' };

export default function Navbar({ title }) {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const { sidebarOpen } = useSelector((s) => s.ui);

  return (
    <header
      className="flex items-center justify-between px-5 h-14 flex-shrink-0"
      style={{
        background: 'rgba(10,10,20,0.9)',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        backdropFilter: 'blur(20px)',
      }}
    >
      {/* Left */}
      <div className="flex items-center gap-3">
        {!sidebarOpen && (
          <button
            onClick={() => dispatch(toggleSidebar())}
            className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-white/5 transition-colors"
          >
            <Menu size={16} />
          </button>
        )}
        <div>
          <h1 className="text-sm font-semibold text-white">{title}</h1>
          <p className="text-[10px] text-slate-600">{ROLE_HOME[user?.role]}</p>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2">
        <div className="relative hidden sm:block">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" />
          <input
            type="text"
            placeholder="Search..."
            className="pl-8 pr-4 py-2 text-xs rounded-xl text-slate-400 placeholder-slate-600 outline-none"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', width: 160 }}
          />
        </div>

        <NotificationBell />

        <div className="flex items-center gap-2 pl-2" style={{ borderLeft: '1px solid rgba(255,255,255,0.07)' }}>
          <Avatar name={user?.name || ''} src={user?.avatar} size="sm" />
          <div className="hidden sm:block">
            <p className="text-xs font-semibold text-white leading-none">{user?.name}</p>
            <p className="text-[10px] text-slate-600 mt-0.5 capitalize">{user?.role}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
