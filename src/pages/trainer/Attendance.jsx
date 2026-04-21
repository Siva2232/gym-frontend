import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { trainerAPI, progressAPI } from '../../services/api';
import { Calendar, CheckCircle, XCircle, Users, ChevronLeft, ChevronRight as ChevRight } from 'lucide-react';
import Card, { CardHeader } from '../../components/ui/Card';
import Avatar from '../../components/ui/Avatar';
import toast from 'react-hot-toast';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const STATUS_COLOR = { present: 'text-green-400', absent: 'text-red-400', late: 'text-amber-400' };
const STATUS_ICON = { present: CheckCircle, absent: XCircle, late: Calendar };

function getDateKey(d) {
  return d.toISOString().split('T')[0];
}

export default function Attendance() {
  const [customers, setCustomers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(false);
  const [today] = useState(new Date());
  const [month, setMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));

  useEffect(() => {
    trainerAPI.getCustomers({ limit: 100 })
      .then((r) => { setCustomers(r.data.data); if (r.data.data.length > 0) setSelected(r.data.data[0]); })
      .catch(() => toast.error('Failed to load customers'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selected) return;
    progressAPI.getAttendance(selected._id, {
      startDate: new Date(month.getFullYear(), month.getMonth(), 1).toISOString(),
      endDate: new Date(month.getFullYear(), month.getMonth() + 1, 0).toISOString(),
    })
      .then((r) => setAttendance(r.data.data?.attendanceLog || []))
      .catch(() => setAttendance([]));
  }, [selected, month]);

  const handleMark = async (status) => {
    if (!selected) return;
    setMarking(true);
    try {
      await trainerAPI.markAttendance(selected._id, { status, date: new Date().toISOString() });
      toast.success(`Marked ${status} for ${selected.name}`);
      // refresh
      const r = await progressAPI.getAttendance(selected._id, {
        startDate: new Date(month.getFullYear(), month.getMonth(), 1).toISOString(),
        endDate: new Date(month.getFullYear(), month.getMonth() + 1, 0).toISOString(),
      });
      setAttendance(r.data.data?.attendanceLog || []);
    } catch {
      toast.error('Mark failed');
    } finally {
      setMarking(false);
    }
  };

  // Build calendar
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1).getDay();
  const attendanceMap = Object.fromEntries(attendance.map((a) => [getDateKey(new Date(a.date)), a.status]));

  const monthName = month.toLocaleDateString('en', { month: 'long', year: 'numeric' });
  const prevMonth = () => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1));
  const nextMonth = () => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1));

  const presentCount = attendance.filter((a) => a.status === 'present').length;
  const absentCount = attendance.filter((a) => a.status === 'absent').length;
  const total = presentCount + absentCount;
  const attendanceRate = total ? Math.round((presentCount / total) * 100) : 0;

  const todayKey = getDateKey(today);
  const markedToday = attendanceMap[todayKey];

  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-xl font-bold text-white">Attendance</h1>
        <p className="text-sm text-slate-500 mt-0.5">Track and mark daily attendance for your clients</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Customer list */}
        <div className="lg:col-span-1">
          <Card padding={false}>
            <CardHeader title="Clients" icon={Users} />
            {loading ? (
              <div className="p-3 space-y-2">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-12 glass-card animate-pulse" />)}</div>
            ) : (
              <div className="p-2 space-y-1 max-h-96 overflow-y-auto">
                {customers.map((c) => (
                  <button
                    key={c._id}
                    onClick={() => setSelected(c)}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl transition-all text-left"
                    style={{
                      background: selected?._id === c._id ? 'rgba(139,92,246,0.12)' : 'transparent',
                      border: `1px solid ${selected?._id === c._id ? 'rgba(139,92,246,0.25)' : 'transparent'}`,
                    }}
                  >
                    <Avatar name={c.name} size="xs" />
                    <p className="text-xs font-semibold text-white truncate">{c.name}</p>
                  </button>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Calendar & Actions */}
        <div className="lg:col-span-3 space-y-4">
          {selected ? (
            <>
              {/* Customer header + mark today */}
              <motion.div key={selected._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-4">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-3">
                    <Avatar name={selected.name} size="md" />
                    <div>
                      <p className="font-semibold text-white">{selected.name}</p>
                      <p className="text-xs text-slate-500">{attendanceRate}% attendance this month</p>
                    </div>
                  </div>
                  {!markedToday ? (
                    <div className="flex gap-2">
                      <button onClick={() => handleMark('present')} disabled={marking} className="btn-primary text-sm py-2">
                        <CheckCircle size={14} /> Present
                      </button>
                      <button onClick={() => handleMark('absent')} disabled={marking} className="btn-danger text-sm py-2">
                        <XCircle size={14} /> Absent
                      </button>
                      <button onClick={() => handleMark('late')} disabled={marking} className="btn-ghost text-sm py-2">
                        <Calendar size={14} /> Late
                      </button>
                    </div>
                  ) : (
                    <span className={`badge text-sm px-3 py-1.5 ${markedToday === 'present' ? 'badge-green' : markedToday === 'absent' ? 'badge-red' : 'badge-amber'}`}>
                      Today: {markedToday}
                    </span>
                  )}
                </div>

                {/* Monthly stats */}
                <div className="grid grid-cols-3 gap-3 mt-4">
                  <div className="p-3 rounded-xl text-center" style={{ background: 'rgba(34,197,94,0.08)' }}>
                    <p className="text-lg font-bold text-green-400">{presentCount}</p>
                    <p className="text-xs text-slate-500">Present</p>
                  </div>
                  <div className="p-3 rounded-xl text-center" style={{ background: 'rgba(239,68,68,0.08)' }}>
                    <p className="text-lg font-bold text-red-400">{absentCount}</p>
                    <p className="text-xs text-slate-500">Absent</p>
                  </div>
                  <div className="p-3 rounded-xl text-center" style={{ background: 'rgba(139,92,246,0.08)' }}>
                    <p className="text-lg font-bold text-violet-400">{attendanceRate}%</p>
                    <p className="text-xs text-slate-500">Rate</p>
                  </div>
                </div>
              </motion.div>

              {/* Calendar */}
              <Card>
                <div className="flex items-center justify-between mb-4">
                  <button onClick={prevMonth} className="p-2 rounded-lg hover:bg-white/5 text-slate-500 transition-colors"><ChevronLeft size={15} /></button>
                  <p className="text-sm font-semibold text-white">{monthName}</p>
                  <button onClick={nextMonth} className="p-2 rounded-lg hover:bg-white/5 text-slate-500 transition-colors"><ChevRight size={15} /></button>
                </div>

                {/* Day headers */}
                <div className="grid grid-cols-7 mb-2">
                  {DAYS.map((d) => (
                    <div key={d} className="text-center text-xs text-slate-600 font-medium py-1">{d}</div>
                  ))}
                </div>

                {/* Calendar grid */}
                <div className="grid grid-cols-7 gap-1">
                  {Array.from({ length: firstDay }).map((_, i) => <div key={`e-${i}`} />)}
                  {Array.from({ length: daysInMonth }).map((_, i) => {
                    const date = new Date(month.getFullYear(), month.getMonth(), i + 1);
                    const key = getDateKey(date);
                    const status = attendanceMap[key];
                    const isToday = key === todayKey;
                    const isFuture = date > today;
                    return (
                      <div
                        key={key}
                        className="aspect-square flex items-center justify-center rounded-lg text-xs font-medium transition-all relative"
                        style={{
                          background: status === 'present' ? 'rgba(34,197,94,0.15)' : status === 'absent' ? 'rgba(239,68,68,0.1)' : status === 'late' ? 'rgba(245,158,11,0.1)' : isToday ? 'rgba(139,92,246,0.15)' : 'rgba(255,255,255,0.02)',
                          border: isToday ? '1px solid rgba(139,92,246,0.4)' : '1px solid transparent',
                          color: status === 'present' ? '#22c55e' : status === 'absent' ? '#ef4444' : status === 'late' ? '#f59e0b' : isFuture ? '#1e293b' : '#94a3b8',
                        }}
                      >
                        {i + 1}
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center gap-4 mt-3 pt-3" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
                  {[['present', '#22c55e', 'Present'], ['absent', '#ef4444', 'Absent'], ['late', '#f59e0b', 'Late']].map(([s, c, l]) => (
                    <div key={s} className="flex items-center gap-1.5">
                      <div className="w-3 h-3 rounded" style={{ background: c, opacity: 0.6 }} />
                      <span className="text-xs text-slate-500">{l}</span>
                    </div>
                  ))}
                </div>
              </Card>
            </>
          ) : (
            <Card><div className="py-12 text-center text-slate-600">Select a customer to view attendance</div></Card>
          )}
        </div>
      </div>
    </div>
  );
}
