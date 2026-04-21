import { Outlet, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';

const PAGE_TITLES = {
  '/admin': 'Dashboard',
  '/admin/trainers': 'Trainer Management',
  '/admin/customers': 'Customer Management',
  '/admin/subscription': 'Subscription Plans',
  '/admin/analytics': 'Analytics',
  '/admin/broadcast': 'Broadcast',
  '/admin/settings': 'Settings',
};

export default function AdminLayout() {
  const location = useLocation();
  const title = PAGE_TITLES[location.pathname] || 'Admin';

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#050508' }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Navbar title={title} />
        <main className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="h-full"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
