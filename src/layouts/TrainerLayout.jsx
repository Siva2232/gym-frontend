import { Outlet, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';

const PAGE_TITLES = {
  '/trainer': 'Dashboard',
  '/trainer/customers': 'My Customers',
  '/trainer/diets': 'Diet Plans',
  '/trainer/workouts': 'Workout Plans',
  '/trainer/progress': 'Customer Progress',
  '/trainer/attendance': 'Attendance',
  '/trainer/messages': 'Messages',
  '/trainer/settings': 'Settings',
};

export default function TrainerLayout() {
  const location = useLocation();
  const title = PAGE_TITLES[location.pathname] || 'Trainer';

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
