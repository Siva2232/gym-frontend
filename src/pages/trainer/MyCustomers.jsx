import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { trainerAPI } from '../../services/api';
import { Users, Plus, Search, Eye, Edit, Mail, Target, Phone } from 'lucide-react';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Avatar from '../../components/ui/Avatar';
import Card, { CardHeader } from '../../components/ui/Card';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const GOALS = ['weight_loss', 'muscle_gain', 'maintenance', 'general_fitness'];
const GOAL_LABEL = { weight_loss: 'Weight Loss', muscle_gain: 'Muscle Gain', maintenance: 'Maintenance', general_fitness: 'General Fitness' };
const GOAL_COLOR = { weight_loss: 'badge-red', muscle_gain: 'badge-blue', maintenance: 'badge-amber', general_fitness: 'badge-green' };

export default function MyCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '', email: '', phone: '', goal: 'general_fitness',
    height: '', weight: '', age: '', gender: '', sendInvite: true,
  });

  const load = () => {
    setLoading(true);
    trainerAPI.getCustomers({ search })
      .then((r) => setCustomers(r.data.data))
      .catch(() => toast.error('Failed to load customers'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [search]);

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const handleCreate = async () => {
    if (!form.name || !form.email) return toast.error('Name and email are required');
    setSaving(true);
    try {
      await trainerAPI.createCustomer(form);
      toast.success(form.sendInvite ? 'Customer created & invite sent!' : 'Customer created!');
      setModal(false);
      setForm({ name: '', email: '', phone: '', goal: 'general_fitness', height: '', weight: '', age: '', gender: '', sendInvite: true });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create customer');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">My Customers</h1>
          <p className="text-sm text-slate-500 mt-0.5">Manage your assigned clients</p>
        </div>
        <button onClick={() => setModal(true)} className="btn-primary">
          <Plus size={15} /> Add Customer
        </button>
      </div>

      {/* Search + count */}
      <div className="flex gap-3">
        <div className="flex-1 glass-card p-3 flex items-center gap-3">
          <Search size={14} className="text-slate-500 flex-shrink-0 ml-1" />
          <input
            type="text"
            placeholder="Search customers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent outline-none text-sm text-white placeholder-slate-600 flex-1"
          />
        </div>
        <div className="glass-card p-3 flex items-center gap-2 px-5">
          <Users size={14} className="text-violet-400" />
          <span className="text-white font-bold">{customers.length}</span>
          <span className="text-slate-600 text-sm">clients</span>
        </div>
      </div>

      {/* Customer grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="glass-card h-36 animate-pulse" />)}
        </div>
      ) : customers.length === 0 ? (
        <Card>
          <div className="py-14 text-center">
            <Users size={48} className="text-slate-700 mx-auto mb-4" />
            <p className="text-slate-400 font-semibold">No customers yet</p>
            <p className="text-slate-600 text-sm mt-1">Add your first client to get started</p>
            <button onClick={() => setModal(true)} className="btn-primary mt-5">
              <Plus size={14} /> Add First Customer
            </button>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {customers.map((c, i) => (
            <motion.div
              key={c._id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card-hover p-4"
            >
              <div className="flex items-start justify-between mb-3">
                <Avatar name={c.name} size="md" />
                <span className={`badge ${c.isActive ? 'badge-green' : 'badge-red'}`}>
                  {c.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              <h3 className="font-semibold text-white text-sm">{c.name}</h3>
              <div className="flex items-center gap-1.5 mt-1 mb-2">
                <Mail size={11} className="text-slate-600" />
                <p className="text-xs text-slate-500 truncate">{c.email}</p>
              </div>
              {c.phone && (
                <div className="flex items-center gap-1.5 mb-2">
                  <Phone size={11} className="text-slate-600" />
                  <p className="text-xs text-slate-500">{c.phone}</p>
                </div>
              )}
              <span className={`badge ${GOAL_COLOR[c.goal] || 'badge-blue'} mt-1`}>
                <Target size={9} /> {GOAL_LABEL[c.goal] || '—'}
              </span>

              <div className="flex gap-2 mt-4">
                <Link
                  to={`/trainer/customers/${c._id}`}
                  className="btn-ghost flex-1 text-xs py-2"
                >
                  <Eye size={12} /> View
                </Link>
                <Link
                  to={`/trainer/diets?customerId=${c._id}`}
                  className="btn-primary flex-1 text-xs py-2"
                >
                  <Edit size={12} /> Manage
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Create Customer Modal */}
      <Modal isOpen={modal} onClose={() => setModal(false)} title="Add New Customer" size="lg">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Full Name *" placeholder="Jane Doe" value={form.name} onChange={set('name')} />
          <Input label="Email Address *" type="email" placeholder="jane@example.com" value={form.email} onChange={set('email')} />
          <Input label="Phone" type="tel" placeholder="+1 234 567 8900" value={form.phone} onChange={set('phone')} />
          <div>
            <label className="text-sm font-medium text-slate-300 block mb-1.5">Fitness Goal</label>
            <select className="input-field" value={form.goal} onChange={set('goal')}>
              {GOALS.map((g) => <option key={g} value={g}>{GOAL_LABEL[g]}</option>)}
            </select>
          </div>
          <Input label="Height (cm)" type="number" placeholder="175" value={form.height} onChange={set('height')} />
          <Input label="Weight (kg)" type="number" placeholder="70" value={form.weight} onChange={set('weight')} />
          <Input label="Age" type="number" placeholder="28" value={form.age} onChange={set('age')} />
          <div>
            <label className="text-sm font-medium text-slate-300 block mb-1.5">Gender</label>
            <select className="input-field" value={form.gender} onChange={set('gender')}>
              <option value="">— Select —</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>

        {/* Invite toggle */}
        <div className="mt-4 flex items-center gap-3 p-3 rounded-xl" style={{ background: 'rgba(139,92,246,0.06)', border: '1px solid rgba(139,92,246,0.15)' }}>
          <input
            type="checkbox"
            id="sendInvite"
            checked={form.sendInvite}
            onChange={set('sendInvite')}
            className="w-4 h-4 accent-violet-500"
          />
          <label htmlFor="sendInvite" className="text-sm text-slate-300 cursor-pointer">
            <span className="font-semibold text-white">Send invite email</span> — Customer will receive a link to set their password
          </label>
        </div>

        <div className="flex gap-3 mt-5">
          <button onClick={() => setModal(false)} className="btn-ghost flex-1">Cancel</button>
          <button onClick={handleCreate} disabled={saving} className="btn-primary flex-1">
            {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Plus size={14} /> Create Customer</>}
          </button>
        </div>
      </Modal>
    </div>
  );
}
