import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { adminAPI } from '../../services/api';
import { UserCheck, Plus, Search, Trash2, Edit, ToggleLeft, ToggleRight, Users, Mail } from 'lucide-react';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Avatar from '../../components/ui/Avatar';
import Card, { CardHeader } from '../../components/ui/Card';
import toast from 'react-hot-toast';

export default function TrainerManagement() {
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null); // 'create' | 'edit'
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    adminAPI.getTrainers({ search })
      .then((r) => setTrainers(r.data.data))
      .catch(() => toast.error('Failed to load trainers'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [search]);

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const openCreate = () => { setForm({ name: '', email: '', password: '', phone: '' }); setSelected(null); setModal('create'); };
  const openEdit = (t) => { setSelected(t); setForm({ name: t.name, email: t.email, phone: t.phone || '', password: '' }); setModal('edit'); };
  const closeModal = () => { setModal(null); setSelected(null); };

  const handleSave = async () => {
    if (!form.name || !form.email) return toast.error('Name and email are required');
    if (modal === 'create' && !form.password) return toast.error('Password is required');
    setSaving(true);
    try {
      if (modal === 'create') {
        await adminAPI.createTrainer(form);
        toast.success('Trainer created!');
      } else {
        await adminAPI.updateTrainer(selected._id, { name: form.name, phone: form.phone });
        toast.success('Trainer updated!');
      }
      closeModal();
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this trainer? Their customers will be unassigned.')) return;
    try {
      await adminAPI.deleteTrainer(id);
      toast.success('Trainer deleted');
      load();
    } catch {
      toast.error('Delete failed');
    }
  };

  const handleToggle = async (id) => {
    try {
      await adminAPI.toggleUserStatus(id);
      setTrainers((prev) => prev.map((t) => t._id === id ? { ...t, isActive: !t.isActive } : t));
      toast.success('Status updated');
    } catch {
      toast.error('Toggle failed');
    }
  };

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Trainer Management</h1>
          <p className="text-sm text-slate-500 mt-0.5">Create and manage your training staff</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus size={15} /> Add Trainer
        </button>
      </div>

      {/* Search + Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="sm:col-span-2 glass-card p-3 flex items-center gap-3">
          <Search size={14} className="text-slate-500 flex-shrink-0 ml-1" />
          <input
            type="text"
            placeholder="Search trainers by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent outline-none text-sm text-white placeholder-slate-600 flex-1"
          />
        </div>
        <div className="glass-card p-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(139,92,246,0.15)' }}>
            <UserCheck size={15} className="text-violet-400" />
          </div>
          <div>
            <p className="text-lg font-bold text-white">{trainers.length}</p>
            <p className="text-xs text-slate-600">Total Trainers</p>
          </div>
        </div>
      </div>

      {/* Table */}
      <Card padding={false}>
        <CardHeader
          title="All Trainers"
          subtitle={`${trainers.length} trainers in your gym`}
          icon={UserCheck}
          action={<span className="badge badge-purple">{trainers.filter((t) => t.isActive).length} Active</span>}
        />
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-slate-600">Loading...</div>
          ) : trainers.length === 0 ? (
            <div className="p-12 text-center">
              <UserCheck size={40} className="text-slate-700 mx-auto mb-3" />
              <p className="text-slate-500">No trainers found</p>
              <button onClick={openCreate} className="btn-primary mt-4 text-sm">Add First Trainer</button>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Trainer</th>
                  <th>Email</th>
                  <th>Customers</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {trainers.map((trainer, i) => (
                  <motion.tr
                    key={trainer._id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03 }}
                  >
                    <td>
                      <div className="flex items-center gap-2.5">
                        <Avatar name={trainer.name} size="sm" />
                        <div>
                          <p className="text-sm font-semibold text-white">{trainer.name}</p>
                          <p className="text-xs text-slate-600">{trainer.phone || '—'}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-1.5 text-slate-400">
                        <Mail size={12} />
                        {trainer.email}
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-1.5">
                        <Users size={12} className="text-slate-600" />
                        <span className="text-white font-semibold">{trainer.customerCount ?? 0}</span>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${trainer.isActive ? 'badge-green' : 'badge-red'}`}>
                        {trainer.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="text-slate-500 text-xs">
                      {new Date(trainer.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEdit(trainer)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-white/5 transition-colors"
                        >
                          <Edit size={13} />
                        </button>
                        <button
                          onClick={() => handleToggle(trainer._id)}
                          className={`p-1.5 rounded-lg transition-colors ${trainer.isActive ? 'text-green-400 hover:text-green-300' : 'text-slate-600 hover:text-slate-400'}`}
                        >
                          {trainer.isActive ? <ToggleRight size={13} /> : <ToggleLeft size={13} />}
                        </button>
                        <button
                          onClick={() => handleDelete(trainer._id)}
                          className="p-1.5 rounded-lg text-slate-600 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                        >
                          <Trash2 size={13} />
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

      {/* Create/Edit Modal */}
      <Modal
        isOpen={!!modal}
        onClose={closeModal}
        title={modal === 'create' ? 'Add New Trainer' : 'Edit Trainer'}
      >
        <div className="flex flex-col gap-4">
          <Input label="Full Name" placeholder="John Smith" value={form.name} onChange={set('name')} required />
          <Input label="Email Address" type="email" placeholder="trainer@gym.com" value={form.email} onChange={set('email')} required />
          <Input label="Phone Number" type="tel" placeholder="+1 234 567 8900" value={form.phone} onChange={set('phone')} />
          {modal === 'create' && (
            <Input label="Password" type="password" placeholder="Min. 6 characters" value={form.password} onChange={set('password')} required />
          )}
          <div className="flex gap-3 pt-2">
            <button onClick={closeModal} className="btn-ghost flex-1">Cancel</button>
            <button onClick={handleSave} disabled={saving} className="btn-primary flex-1">
              {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : modal === 'create' ? 'Create Trainer' : 'Save Changes'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
