import { useState } from 'react';
import { motion } from 'framer-motion';
import { adminAPI } from '../../services/api';
import { Megaphone, Send, Users, UserCheck, User } from 'lucide-react';
import Card, { CardHeader } from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import toast from 'react-hot-toast';

const TARGET_OPTIONS = [
  { value: 'all', label: 'Everyone', icon: Users },
  { value: 'trainer', label: 'All Trainers', icon: UserCheck },
  { value: 'customer', label: 'All Customers', icon: User },
];

export default function BroadcastPage() {
  const [form, setForm] = useState({ title: '', message: '', targetRole: 'all' });
  const [sending, setSending] = useState(false);

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const handleSend = async () => {
    if (!form.title || !form.message) return toast.error('Title and message are required');
    setSending(true);
    try {
      const res = await adminAPI.broadcast(form);
      toast.success(res.data.message);
      setForm({ title: '', message: '', targetRole: 'all' });
    } catch {
      toast.error('Broadcast failed');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="p-6 space-y-5 max-w-2xl">
      <div>
        <h1 className="text-xl font-bold text-white">Broadcast Notifications</h1>
        <p className="text-sm text-slate-500 mt-0.5">Send announcements to all members or a specific group</p>
      </div>

      <Card>
        <CardHeader title="Send Broadcast" icon={Megaphone} subtitle="Reaches all users in real-time" />

        <div className="flex flex-col gap-4">
          {/* Target selection */}
          <div>
            <label className="text-sm font-medium text-slate-300 block mb-2">Target Audience</label>
            <div className="flex gap-3">
              {TARGET_OPTIONS.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  onClick={() => setForm((p) => ({ ...p, targetRole: value }))}
                  className="flex-1 flex flex-col items-center gap-1.5 py-3 rounded-xl text-sm font-medium transition-all"
                  style={{
                    background: form.targetRole === value ? 'rgba(139,92,246,0.15)' : 'rgba(255,255,255,0.03)',
                    border: `1px solid ${form.targetRole === value ? 'rgba(139,92,246,0.3)' : 'rgba(255,255,255,0.06)'}`,
                    color: form.targetRole === value ? '#a78bfa' : '#64748b',
                  }}
                >
                  <Icon size={16} />
                  {label}
                </button>
              ))}
            </div>
          </div>

          <Input label="Notification Title" placeholder="Important Announcement" value={form.title} onChange={set('title')} />

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-300">Message</label>
            <textarea
              className="input-field resize-none"
              style={{ minHeight: 100 }}
              placeholder="Enter your message here..."
              value={form.message}
              onChange={set('message')}
            />
          </div>

          {/* Preview */}
          {(form.title || form.message) && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="p-4 rounded-xl overflow-hidden"
              style={{ background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.15)' }}
            >
              <p className="text-xs text-violet-400 font-semibold mb-2">PREVIEW</p>
              <p className="text-sm font-semibold text-white">{form.title || 'Title...'}</p>
              <p className="text-xs text-slate-400 mt-1">{form.message || 'Message...'}</p>
            </motion.div>
          )}

          <button onClick={handleSend} disabled={sending} className="btn-primary">
            {sending ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <Send size={15} /> Send Broadcast
              </>
            )}
          </button>
        </div>
      </Card>
    </div>
  );
}
