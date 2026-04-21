import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { adminAPI } from '../../services/api';
import { Users, Search, UserCheck, ToggleLeft, ToggleRight, Filter, Mail, Target } from 'lucide-react';
import Avatar from '../../components/ui/Avatar';
import Card, { CardHeader } from '../../components/ui/Card';
import Modal from '../../components/ui/Modal';
import toast from 'react-hot-toast';

const GOAL_LABEL = {
  weight_loss: 'Weight Loss',
  muscle_gain: 'Muscle Gain',
  maintenance: 'Maintenance',
  general_fitness: 'General Fitness',
};

export default function CustomerManagement() {
  const [customers, setCustomers] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [assignModal, setAssignModal] = useState(null);
  const [selectedTrainerId, setSelectedTrainerId] = useState('');

  const load = () => {
    setLoading(true);
    Promise.all([
      adminAPI.getCustomers({ search }),
      adminAPI.getTrainers({ limit: 100 }),
    ])
      .then(([cRes, tRes]) => {
        setCustomers(cRes.data.data);
        setTrainers(tRes.data.data);
      })
      .catch(() => toast.error('Failed to load data'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [search]);

  const handleToggle = async (id) => {
    try {
      await adminAPI.toggleUserStatus(id);
      setCustomers((prev) => prev.map((c) => c._id === id ? { ...c, isActive: !c.isActive } : c));
      toast.success('Status updated');
    } catch {
      toast.error('Toggle failed');
    }
  };

  const openAssign = (customer) => {
    setAssignModal(customer);
    setSelectedTrainerId(customer.trainerId?._id || customer.trainerId || '');
  };

  const handleAssign = async () => {
    if (!selectedTrainerId) return toast.error('Select a trainer');
    try {
      await adminAPI.assignTrainer(assignModal._id, selectedTrainerId);
      toast.success('Trainer assigned!');
      setAssignModal(null);
      load();
    } catch {
      toast.error('Assignment failed');
    }
  };

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Customer Management</h1>
          <p className="text-sm text-slate-500 mt-0.5">View and manage all gym members</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="badge badge-blue">
            <Users size={10} /> {customers.length} Members
          </span>
        </div>
      </div>

      {/* Search */}
      <div className="glass-card p-3 flex items-center gap-3">
        <Search size={14} className="text-slate-500 flex-shrink-0 ml-1" />
        <input
          type="text"
          placeholder="Search members by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-transparent outline-none text-sm text-white placeholder-slate-600 flex-1"
        />
      </div>

      {/* Table */}
      <Card padding={false}>
        <CardHeader title="All Members" subtitle={`${customers.length} registered customers`} icon={Users} />
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-slate-600">Loading members...</div>
          ) : customers.length === 0 ? (
            <div className="p-12 text-center">
              <Users size={40} className="text-slate-700 mx-auto mb-3" />
              <p className="text-slate-500">No customers yet</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Email</th>
                  <th>Goal</th>
                  <th>Trainer</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c, i) => (
                  <motion.tr
                    key={c._id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.02 }}
                  >
                    <td>
                      <div className="flex items-center gap-2.5">
                        <Avatar name={c.name} size="sm" />
                        <div>
                          <p className="text-sm font-semibold text-white">{c.name}</p>
                          <p className="text-xs text-slate-600">{c.phone || '—'}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-1.5 text-slate-400">
                        <Mail size={12} />
                        {c.email}
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-1.5">
                        <Target size={12} className="text-slate-600" />
                        <span className="text-xs text-slate-400">{GOAL_LABEL[c.goal] || '—'}</span>
                      </div>
                    </td>
                    <td>
                      {c.trainerId ? (
                        <div className="flex items-center gap-1.5">
                          <Avatar name={c.trainerId.name || ''} size="xs" />
                          <span className="text-xs text-slate-400">{c.trainerId.name}</span>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-600">Unassigned</span>
                      )}
                    </td>
                    <td>
                      <span className={`badge ${c.isActive ? 'badge-green' : 'badge-red'}`}>
                        {c.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="text-slate-500 text-xs">{new Date(c.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openAssign(c)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-violet-400 hover:bg-violet-500/10 transition-colors"
                          title="Assign Trainer"
                        >
                          <UserCheck size={13} />
                        </button>
                        <button
                          onClick={() => handleToggle(c._id)}
                          className={`p-1.5 rounded-lg transition-colors ${c.isActive ? 'text-green-400 hover:text-green-300' : 'text-slate-600 hover:text-slate-400'}`}
                        >
                          {c.isActive ? <ToggleRight size={13} /> : <ToggleLeft size={13} />}
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      {/* Assign Trainer Modal */}
      <Modal isOpen={!!assignModal} onClose={() => setAssignModal(null)} title="Assign Trainer">
        <div className="flex flex-col gap-4">
          {assignModal && (
            <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
              <Avatar name={assignModal.name} size="md" />
              <div>
                <p className="font-semibold text-white text-sm">{assignModal.name}</p>
                <p className="text-xs text-slate-500">{assignModal.email}</p>
              </div>
            </div>
          )}
          <div>
            <label className="text-sm font-medium text-slate-300 block mb-2">Select Trainer</label>
            <select
              className="input-field"
              value={selectedTrainerId}
              onChange={(e) => setSelectedTrainerId(e.target.value)}
            >
              <option value="">— Choose a trainer —</option>
              {trainers.map((t) => (
                <option key={t._id} value={t._id}>{t.name} ({t.customerCount ?? 0} customers)</option>
              ))}
            </select>
          </div>
          <div className="flex gap-3 pt-1">
            <button onClick={() => setAssignModal(null)} className="btn-ghost flex-1">Cancel</button>
            <button onClick={handleAssign} className="btn-primary flex-1">Assign Trainer</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
