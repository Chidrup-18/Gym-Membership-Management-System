import { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import PageHeader from '../components/PageHeader';
import { Btn, Card, CardTitle, StatCard, Badge, Alert, FormGroup, Table, Td, Spinner, Empty } from '../components/UI';
import ChangePassword from '../components/ChangePassword';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const trainerLinks = [
  { to: '/trainer',             label: 'Dashboard',   icon: '◈' },
  { to: '/trainer/attendance',  label: 'Attendance',  icon: '▦' },
  { to: '/trainer/schedule',    label: 'My Schedule', icon: '◑' },
  { to: '/trainer/add-session', label: 'Add Session', icon: '+' },
  { to: '/trainer/members',     label: 'Members',     icon: '◉' },
  { to: '/trainer/password',    label: 'Password',    icon: '🔑' }, // NEW
];

// ─── Home ──────────────────────────────────────────────────────────
function Home() {
  const { user } = useAuth();
  const [att,       setAtt]       = useState([]);
  const [sessions,  setSessions]  = useState([]);
  const [available, setAvailable] = useState(false);
  const [alert,     setAlert]     = useState(null);
  const [loading,   setLoading]   = useState(true);

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    Promise.all([api.get('/attendance/me'), api.get('/schedules/mine'), api.get('/trainers')])
      .then(([a, s, t]) => {
        setAtt(a.data);
        setSessions(s.data);
        const me = t.data.find(tr => tr.email === user?.email);
        if (me) setAvailable(me.available);
      })
      .finally(() => setLoading(false));
  }, []);

  const alreadyIn = att.find(a => a.date === today);

  const checkin = async () => {
    try {
      await api.post('/attendance/checkin');
      const res = await api.get('/attendance/me');
      setAtt(res.data);
      setAlert({ msg: `Attendance marked at ${res.data[0].checkin}`, type: 'success' });
    } catch (e) {
      setAlert({ msg: e.response?.data?.message || 'Error', type: e.response?.status === 409 ? 'info' : 'danger' });
    }
    setTimeout(() => setAlert(null), 4000);
  };

  const toggleAvailability = async () => {
    try {
      const res = await api.patch('/trainers/availability', { available: !available });
      setAvailable(res.data.available);
      setAlert({ msg: `Status: ${res.data.available ? 'Available' : 'Unavailable'}`, type: 'success' });
    } catch { setAlert({ msg: 'Failed to update status', type: 'danger' }); }
    setTimeout(() => setAlert(null), 4000);
  };

  const totalEnrolled = sessions.reduce((sum, s) => sum + s.enrolled, 0);

  return (
    <div className="fade-in">
      <PageHeader
        title={`HELLO, ${user?.name?.split(' ')[0]?.toUpperCase()}`}
        subtitle={`// ${new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}`}
        action={
          <div style={{ display: 'flex', gap: 10 }}>
            <Btn variant={available ? 'success' : 'outline'} size="sm" onClick={toggleAvailability}>
              {available ? '● Available' : '○ Set Available'}
            </Btn>
            <Btn style={alreadyIn ? { background: 'var(--success)', color: 'var(--black)' } : {}} onClick={!alreadyIn ? checkin : undefined}>
              {alreadyIn ? `✓ ${alreadyIn.checkin}` : 'Mark Attendance →'}
            </Btn>
          </div>
        }
      />
      <div style={{ padding: '28px 36px' }}>
        {alert && <Alert message={alert.msg} type={alert.type} />}
        {loading ? <Spinner /> : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 16, marginBottom: 28 }}>
              <StatCard label="My Sessions"    value={sessions.length} sub="Scheduled"           color="accent" />
              <StatCard label="Total Enrolled" value={totalEnrolled}   sub="Across all sessions" color="blue"   />
              <StatCard label="My Check-ins"   value={att.length}      sub="Total attendance"    color="green"  />
            </div>
            <Card>
              <CardTitle>Today's Sessions</CardTitle>
              {sessions.length ? sessions.map(s => (
                <div key={s._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                  <div>
                    <strong style={{ color: 'var(--white)' }}>{s.title}</strong>
                    <div style={{ fontSize: 11, color: 'var(--muted)', fontFamily: 'Space Mono,monospace', marginTop: 2 }}>{s.day} · {s.slot}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontFamily: 'Bebas Neue,sans-serif', fontSize: '1.5rem', color: 'var(--accent)' }}>{s.enrolled}</div>
                    <div style={{ fontSize: 10, color: 'var(--muted)' }}>/ {s.capacity}</div>
                  </div>
                </div>
              )) : <Empty message="No sessions yet. Add one!" />}
            </Card>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Attendance ────────────────────────────────────────────────────
function AttendanceLog() {
  const [records, setRecords]         = useState([]);
  const [assignedMembers, setAssignedMembers] = useState([]);
  const [todayRecords, setTodayRecords] = useState([]);
  const [alert,   setAlert]           = useState(null);
  const [loading, setLoading]         = useState(true);
  const today = new Date().toISOString().split('T')[0];

  const loadAll = async () => {
    try {
      const [self, assigned, todayList] = await Promise.all([
        api.get('/attendance/me'),
        api.get('/attendance/assigned-members'),
        api.get('/attendance/today'),
      ]);
      setRecords(self.data);
      setAssignedMembers(assigned.data);
      setTodayRecords(todayList.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAll(); }, []);

  const checkin = async () => {
    try {
      await api.post('/attendance/checkin');
      const res = await api.get('/attendance/me');
      setRecords(res.data);
      setAlert({ msg: `Marked at ${res.data[0].checkin}`, type: 'success' });
    } catch (e) {
      setAlert({ msg: e.response?.data?.message || 'Error', type: e.response?.status === 409 ? 'info' : 'danger' });
    }
    setTimeout(() => setAlert(null), 4000);
  };

  const markMemberAttendance = async (memberId, memberName) => {
    try {
      await api.post(`/attendance/checkin/member/${memberId}`);
      setAlert({ msg: `Marked ${memberName}'s attendance`, type: 'success' });
      const todayList = await api.get('/attendance/today');
      setTodayRecords(todayList.data);
    } catch (e) {
      setAlert({ msg: e.response?.data?.message || 'Error marking attendance', type: 'danger' });
    }
    setTimeout(() => setAlert(null), 4000);
  };

  const fmt = d => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const alreadyIn = records.find(r => r.date === today);

  return (
    <div className="fade-in">
      <PageHeader title="ATTENDANCE" subtitle="// My Attendance Log"
        action={
          <Btn style={alreadyIn ? { background: 'var(--success)', color: 'var(--black)' } : {}} onClick={!alreadyIn ? checkin : undefined}>
            {alreadyIn ? `✓ ${alreadyIn.checkin}` : 'Mark Today →'}
          </Btn>
        }
      />
      <div style={{ padding: '28px 36px' }}>
        {alert && <Alert message={alert.msg} type={alert.type} />}
        {loading ? <Spinner /> : (
          <>
            <Card>
              <CardTitle>My Attendance</CardTitle>
              {records.length ? (
                <Table headers={['Date', 'Check-in Time', 'Status']}
                  rows={records.map(r => (
                    <tr key={r._id}>
                      <Td>{fmt(r.date)}</Td>
                      <Td mono>{r.checkin}</Td>
                      <Td><Badge variant="green">Present</Badge></Td>
                    </tr>
                  ))}
                />
              ) : <Empty message="No records yet" />}
            </Card>

            <Card style={{ marginTop: 24 }}>
              <CardTitle>Trainee Attendance</CardTitle>
              {assignedMembers.length ? (
                <Table headers={['USN', 'Member', 'Dept', 'Status', 'Action']}
                  rows={assignedMembers.map(member => {
                    const checked = todayRecords.some(r => r.user?._id === member._id);
                    return (
                      <tr key={member._id}>
                        <Td mono>{member.rollNo || '—'}</Td>
                        <Td>{member.name}</Td>
                        <Td>{member.dept || '—'}</Td>
                        <Td>
                          {checked ? <Badge variant="green">Checked In</Badge> : <Badge variant="gray">Pending</Badge>}
                        </Td>
                        <Td>
                          <Btn size="sm" onClick={() => markMemberAttendance(member._id, member.name)} disabled={checked}>
                            {checked ? '✔' : 'Mark'}
                          </Btn>
                        </Td>
                      </tr>
                    );
                  })}
                />
              ) : <Empty message="No assigned members yet" />}
            </Card>
          </>
        )}
      </div>
    </div>
  );
}

// ─── My Schedule ───────────────────────────────────────────────────
function MySchedule() {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [alert,    setAlert]    = useState(null);

  const load = () => { api.get('/schedules/mine').then(r => setSessions(r.data)).finally(() => setLoading(false)); };
  useEffect(load, []);

  const remove = async (id) => {
    if (!confirm('Remove this session?')) return;
    await api.delete(`/schedules/${id}`);
    setAlert({ msg: 'Session removed', type: 'success' });
    load();
    setTimeout(() => setAlert(null), 4000);
  };

  return (
    <div className="fade-in">
      <PageHeader title="MY SCHEDULE" subtitle="// Weekly Sessions"
        action={<Btn size="sm" onClick={() => navigate('/trainer/add-session')}>+ Add Session</Btn>}
      />
      <div style={{ padding: '28px 36px' }}>
        {alert && <Alert message={alert.msg} type={alert.type} />}
        {loading ? <Spinner /> : !sessions.length ? <Empty message="No sessions yet. Add one!" /> : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {sessions.map(s => (
              <div key={s._id} style={{ background: 'var(--iron)', border: '1px solid var(--border)', borderLeft: '3px solid var(--accent)', padding: 20, borderRadius: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <strong style={{ color: 'var(--white)', fontSize: 15 }}>{s.title}</strong>
                  <div style={{ fontSize: 12, color: 'var(--muted)', fontFamily: 'Space Mono,monospace', marginTop: 4 }}>{s.day} · {s.slot}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontFamily: 'Bebas Neue,sans-serif', fontSize: '1.6rem', color: 'var(--accent)', lineHeight: 1 }}>{s.enrolled}</div>
                    <div style={{ fontSize: 10, color: 'var(--muted)' }}>/ {s.capacity} students</div>
                  </div>
                  <Btn size="sm" variant="danger" onClick={() => remove(s._id)}>×</Btn>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Add Session ───────────────────────────────────────────────────
function AddSession() {
  const [form,  setForm]  = useState({ title: '', day: 'Monday', slot: '', capacity: 15 });
  const [alert, setAlert] = useState(null);

  const submit = async () => {
    if (!form.title || !form.slot) return setAlert({ msg: 'Fill all fields', type: 'danger' });
    try {
      await api.post('/schedules', form);
      setAlert({ msg: `Session "${form.title}" added!`, type: 'success' });
      setForm({ title: '', day: 'Monday', slot: '', capacity: 15 });
    } catch (e) { setAlert({ msg: e.response?.data?.message || 'Error', type: 'danger' }); }
    setTimeout(() => setAlert(null), 4000);
  };

  return (
    <div className="fade-in">
      <PageHeader title="ADD SESSION" subtitle="// Create New Workout Schedule" />
      <div style={{ padding: '28px 36px' }}>
        {alert && <Alert message={alert.msg} type={alert.type} />}
        <div style={{ background: 'var(--charcoal)', border: '1px solid var(--border)', borderRadius: 4, padding: 28, maxWidth: 460 }}>
          <CardTitle>Session Details</CardTitle>
          <FormGroup label="Session Title"><input placeholder="e.g. HIIT Cardio Blast" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /></FormGroup>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <FormGroup label="Day">
              <select value={form.day} onChange={e => setForm({ ...form, day: e.target.value })}>
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map(d => <option key={d}>{d}</option>)}
              </select>
            </FormGroup>
            <FormGroup label="Time Slot"><input placeholder="e.g. 7–9 AM" value={form.slot} onChange={e => setForm({ ...form, slot: e.target.value })} /></FormGroup>
          </div>
          <FormGroup label="Max Capacity"><input type="number" placeholder="15" value={form.capacity} onChange={e => setForm({ ...form, capacity: parseInt(e.target.value) || 15 })} /></FormGroup>
          <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
            <Btn onClick={submit}>Create Session →</Btn>
            <Btn variant="outline" onClick={() => setForm({ title: '', day: 'Monday', slot: '', capacity: 15 })}>Clear</Btn>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Members View ──────────────────────────────────────────────────
function MembersView() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { api.get('/members').then(r => setMembers(r.data)).finally(() => setLoading(false)); }, []);
  const planColor = { Basic: 'gray', Standard: 'blue', Premium: 'orange' };
  return (
    <div className="fade-in">
      <PageHeader title="MEMBERS" subtitle="// Registered Students (View Only)" />
      <div style={{ padding: '28px 36px' }}>
        {loading ? <Spinner /> : !members.length ? <Empty message="No members yet" /> : (
          <Table headers={['USN', 'Name', 'Dept', 'Year', 'Phone', 'Plan']}
            rows={members.map(m => (
              <tr key={m._id}>
                <Td mono><span style={{ color: 'var(--accent)' }}>{m.rollNo || '—'}</span></Td>
                <Td><strong style={{ color: 'var(--white)' }}>{m.name}</strong></Td>
                <Td>{m.dept || '—'}</Td>
                <Td>{m.year || '—'}</Td>
                <Td mono>{m.phone || '—'}</Td>
                <Td><Badge variant={planColor[m.plan] || 'gray'}>{m.plan}</Badge></Td>
              </tr>
            ))}
          />
        )}
      </div>
    </div>
  );
}

// ─── Password Page ─────────────────────────────────────────────────
function PasswordPage() {
  return (
    <div className="fade-in">
      <PageHeader title="PASSWORD" subtitle="// Account Security" />
      <div style={{ padding: '28px 36px', maxWidth: 480 }}>
        <ChangePassword />
      </div>
    </div>
  );
}

// ─── Trainer Shell ─────────────────────────────────────────────────
export default function TrainerDashboard() {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar links={trainerLinks} />
      <main style={{ flex: 1, overflow: 'auto', background: 'var(--black)' }}>
        <Routes>
          <Route path=""            element={<Home />}         />
          <Route path="attendance"  element={<AttendanceLog />} />
          <Route path="schedule"    element={<MySchedule />}   />
          <Route path="add-session" element={<AddSession />}   />
          <Route path="members"     element={<MembersView />}  />
          <Route path="password"    element={<PasswordPage />} />  {/* NEW */}
          <Route path="*"           element={<Navigate to="/trainer" replace />} />
        </Routes>
      </main>
    </div>
  );
}
