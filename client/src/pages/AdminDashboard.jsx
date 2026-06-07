import { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import PageHeader from '../components/PageHeader';
import { Btn, Card, CardTitle, StatCard, Badge, Alert, FormGroup, Table, Td, Spinner, Empty } from '../components/UI';
import ChangePassword from '../components/ChangePassword';
import ImportStudents from './ImportStudents';
import api from '../utils/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const initials = (name = '') => name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

const adminLinks = [
  { to: '/admin',             label: 'Overview',        icon: '◈' },
  { to: '/admin/members',     label: 'Members',         icon: '◉' },
  { to: '/admin/import',      label: 'Import Students', icon: '⬆' },  // NEW
  { to: '/admin/trainers',    label: 'Trainers',        icon: '▲' },
  { to: '/admin/attendance',  label: 'Attendance',      icon: '▦' },
  { to: '/admin/schedules',   label: 'Schedules',       icon: '◑' },
  { to: '/admin/validate',    label: 'ID Validate',     icon: '◎' },
  { to: '/admin/settings',    label: 'Settings',        icon: '⚙' },  // NEW
];

// ─── Overview ────────────────────────────────────────────────────
function Overview() {
  const [stats, setStats] = useState(null);
  useEffect(() => { api.get('/admin/dashboard').then(r => setStats(r.data)).catch(() => {}); }, []);
  if (!stats) return <Spinner />;
  const planColors = { Basic: '#888', Standard: '#4ecdc4', Premium: '#ff6b35' };
  return (
    <div className="fade-in">
      <PageHeader title="OVERVIEW" subtitle="// Gym Usage Dashboard" />
      <div style={{ padding: '28px 36px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 16, marginBottom: 28 }}>
          <StatCard label="Total Members"     value={stats.totalMembers}    sub="Registered students" color="accent" />
          <StatCard label="Trainers"          value={stats.totalTrainers}   sub="Active staff"        color="blue"   />
          <StatCard label="All-time Logs"     value={stats.totalAttendance} sub="Attendance entries"  color="orange" />
          <StatCard label="Today's Check-ins" value={stats.todayAttendance} sub="Checked in today"    color="green"  />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <Card>
            <CardTitle>Last 7 Days Attendance</CardTitle>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={stats.last7DaysAttendance} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                <XAxis dataKey="date" tick={{ fill: '#888', fontSize: 10 }} tickFormatter={d => d.slice(5)} />
                <YAxis tick={{ fill: '#888', fontSize: 10 }} />
                <Tooltip contentStyle={{ background: '#1e1e1e', border: '1px solid #2a2a2a', color: '#f5f5f0', fontSize: 12 }} />
                <Bar dataKey="count" fill="#e8ff47" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
          <Card>
            <CardTitle>Plan Distribution</CardTitle>
            {stats.planBreakdown.map(p => (
              <div key={p._id} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: planColors[p._id] || '#888', flexShrink: 0 }} />
                <div style={{ flex: 1, fontSize: 13, color: 'var(--silver)' }}>{p._id}</div>
                <div style={{ fontFamily: 'Bebas Neue,sans-serif', fontSize: '1.4rem', color: 'var(--white)' }}>{p.count}</div>
                <div style={{ width: 80, height: 4, background: 'var(--steel)', borderRadius: 2 }}>
                  <div style={{ height: '100%', width: `${Math.min((p.count / stats.totalMembers) * 100, 100)}%`, background: planColors[p._id] || '#888', borderRadius: 2 }} />
                </div>
              </div>
            ))}
            {!stats.planBreakdown.length && <Empty message="No members yet" />}
          </Card>
        </div>
      </div>
    </div>
  );
}

// ─── Members ─────────────────────────────────────────────────────
function Members() {
  const [members,  setMembers]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [alert,    setAlert]    = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', rollNo: '', dept: '', year: '', phone: '', plan: 'Basic' });

  const load = () => { api.get('/members').then(r => setMembers(r.data)).finally(() => setLoading(false)); };
  useEffect(load, []);

  const flash = (msg, type = 'success') => { setAlert({ msg, type }); setTimeout(() => setAlert(null), 4000); };

  const add = async () => {
    if (!form.name || !form.email) return flash('Name and email required', 'danger');
    try {
      await api.post('/members', form);
      flash('Member added successfully');
      setForm({ name: '', email: '', rollNo: '', dept: '', year: '', phone: '', plan: 'Basic' });
      setShowForm(false);
      load();
    } catch (e) { flash(e.response?.data?.message || 'Error', 'danger'); }
  };

  const remove = async (id, name) => {
    if (!confirm(`Remove ${name}?`)) return;
    await api.delete(`/members/${id}`);
    flash('Member removed');
    load();
  };

  const planColors = { Basic: 'gray', Standard: 'blue', Premium: 'orange' };

  return (
    <div className="fade-in">
      <PageHeader title="MEMBERS" subtitle="// Registered Students"
        action={
          <div style={{ display: 'flex', gap: 10 }}>
            <Btn size="sm" variant="outline" onClick={() => window.location.href = '/admin/import'}>⬆ Import Excel</Btn>
            <Btn size="sm" onClick={() => setShowForm(!showForm)}>+ Add Member</Btn>
          </div>
        }
      />
      <div style={{ padding: '28px 36px' }}>
        {alert && <Alert message={alert.msg} type={alert.type} />}

        {showForm && (
          <Card style={{ marginBottom: 24 }}>
            <CardTitle>Add New Member</CardTitle>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
              <FormGroup label="Full Name *"><input placeholder="Rahul Verma" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></FormGroup>
              <FormGroup label="Email *"><input placeholder="student@college.edu" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></FormGroup>
              <FormGroup label="USN / Roll No"><input placeholder="CS21001" value={form.rollNo} onChange={e => setForm({ ...form, rollNo: e.target.value })} /></FormGroup>
              <FormGroup label="Department"><input placeholder="CSE" value={form.dept} onChange={e => setForm({ ...form, dept: e.target.value })} /></FormGroup>
              <FormGroup label="Year"><input placeholder="3rd Year" value={form.year} onChange={e => setForm({ ...form, year: e.target.value })} /></FormGroup>
              <FormGroup label="Phone"><input placeholder="9876543210" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></FormGroup>
              <FormGroup label="Plan">
                <select value={form.plan} onChange={e => setForm({ ...form, plan: e.target.value })}>
                  <option>Basic</option><option>Standard</option><option>Premium</option>
                </select>
              </FormGroup>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
              <Btn onClick={add}>Save Member</Btn>
              <Btn variant="outline" onClick={() => setShowForm(false)}>Cancel</Btn>
            </div>
          </Card>
        )}

        {loading ? <Spinner /> : !members.length ? <Empty message="No members yet. Add one or import from Excel." /> : (
          <Table
            headers={['USN', 'Name', 'Dept', 'Year', 'Phone', 'Plan', 'Pwd Changed', 'Actions']}
            rows={members.map(m => (
              <tr key={m._id}>
                <Td mono><span style={{ color: 'var(--accent)' }}>{m.rollNo || '—'}</span></Td>
                <Td>
                  <strong style={{ color: 'var(--white)' }}>{m.name}</strong>
                  <br /><span style={{ fontSize: 11, color: 'var(--muted)' }}>{m.email}</span>
                </Td>
                <Td>{m.dept || '—'}</Td>
                <Td>{m.year || '—'}</Td>
                <Td mono>{m.phone || '—'}</Td>
                <Td><Badge variant={planColors[m.plan] || 'gray'}>{m.plan}</Badge></Td>
                <Td>
                  <Badge variant={m.passwordChanged ? 'green' : 'orange'}>
                    {m.passwordChanged ? '✓ Yes' : '⚠ No'}
                  </Badge>
                </Td>
                <Td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <Btn size="sm" variant="ghost"
                      onClick={async () => {
                        const next = m.plan === 'Basic' ? 'Standard' : m.plan === 'Standard' ? 'Premium' : 'Basic';
                        await api.patch(`/members/${m._id}/plan`, { plan: next });
                        load();
                      }}>↑ Plan</Btn>
                    <Btn size="sm" variant="danger" onClick={() => remove(m._id, m.name)}>×</Btn>
                  </div>
                </Td>
              </tr>
            ))}
          />
        )}
      </div>
    </div>
  );
}

// ─── Trainers ────────────────────────────────────────────────────
function Trainers() {
  const [trainers, setTrainers] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [alert,    setAlert]    = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', specialty: '' });

  const load = () => { api.get('/trainers').then(r => setTrainers(r.data)).finally(() => setLoading(false)); };
  useEffect(load, []);

  const flash = (msg, type = 'success') => { setAlert({ msg, type }); setTimeout(() => setAlert(null), 4000); };

  const add = async () => {
    if (!form.name || !form.email) return flash('Name and email required', 'danger');
    try { await api.post('/trainers', form); flash('Trainer added'); setForm({ name: '', email: '', specialty: '' }); setShowForm(false); load(); }
    catch (e) { flash(e.response?.data?.message || 'Error', 'danger'); }
  };

  return (
    <div className="fade-in">
      <PageHeader title="TRAINERS" subtitle="// Staff Management"
        action={<Btn size="sm" onClick={() => setShowForm(!showForm)}>+ Add Trainer</Btn>} />
      <div style={{ padding: '28px 36px' }}>
        {alert && <Alert message={alert.msg} type={alert.type} />}
        {showForm && (
          <Card style={{ marginBottom: 24 }}>
            <CardTitle>Add Trainer</CardTitle>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
              <FormGroup label="Name *"><input placeholder="Trainer Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></FormGroup>
              <FormGroup label="Email *"><input placeholder="trainer@college.edu" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></FormGroup>
              <FormGroup label="Specialty"><input placeholder="e.g. Cardio & HIIT" value={form.specialty} onChange={e => setForm({ ...form, specialty: e.target.value })} /></FormGroup>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
              <Btn onClick={add}>Save Trainer</Btn>
              <Btn variant="outline" onClick={() => setShowForm(false)}>Cancel</Btn>
            </div>
          </Card>
        )}
        {loading ? <Spinner /> : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: 16 }}>
            {trainers.map(t => (
              <div key={t._id} style={{ background: 'var(--charcoal)', border: '1px solid var(--border)', borderTop: `2px solid ${t.available ? 'var(--success)' : 'var(--ash)'}`, borderRadius: 4, padding: '24px 20px', textAlign: 'center' }}>
                <div style={{ width: 56, height: 56, background: 'linear-gradient(135deg,var(--accent),var(--blue))', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Bebas Neue,sans-serif', fontSize: '1.4rem', color: 'var(--black)', margin: '0 auto 14px' }}>{initials(t.name)}</div>
                <h4 style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>{t.name}</h4>
                <p style={{ fontSize: 11, color: 'var(--muted)', letterSpacing: 1, textTransform: 'uppercase', fontFamily: 'Space Mono,monospace', marginBottom: 10 }}>{t.specialty || '—'}</p>
                <Badge variant={t.available ? 'green' : 'gray'}>{t.available ? '● Online' : '○ Offline'}</Badge>
                <div style={{ marginTop: 12 }}>
                  <Btn size="sm" variant="danger" onClick={async () => { await api.delete(`/trainers/${t._id}`); load(); }}>Remove</Btn>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Attendance ───────────────────────────────────────────────────
function AttendanceLog() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { api.get('/attendance/all').then(r => setRecords(r.data)).finally(() => setLoading(false)); }, []);
  const fmt = d => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  return (
    <div className="fade-in">
      <PageHeader title="ATTENDANCE" subtitle="// Full Log Report" />
      <div style={{ padding: '28px 36px' }}>
        {loading ? <Spinner /> : !records.length ? <Empty message="No attendance records" /> : (
          <Table headers={['Date', 'Name', 'Roll No', 'Role', 'Check-in']}
            rows={records.map(r => (
              <tr key={r._id}>
                <Td mono>{fmt(r.date)}</Td>
                <Td><strong style={{ color: 'var(--white)' }}>{r.user?.name || '—'}</strong></Td>
                <Td mono>{r.user?.rollNo || '—'}</Td>
                <Td><Badge variant={r.type === 'trainer' ? 'blue' : 'orange'}>{r.type}</Badge></Td>
                <Td mono>{r.checkin}</Td>
              </tr>
            ))}
          />
        )}
      </div>
    </div>
  );
}

// ─── Schedules ────────────────────────────────────────────────────
function Schedules() {
  const [schedules, setSchedules] = useState([]);
  const [loading,   setLoading]   = useState(true);
  useEffect(() => { api.get('/schedules').then(r => setSchedules(r.data)).finally(() => setLoading(false)); }, []);
  return (
    <div className="fade-in">
      <PageHeader title="SCHEDULES" subtitle="// All Trainer Sessions" />
      <div style={{ padding: '28px 36px' }}>
        {loading ? <Spinner /> : !schedules.length ? <Empty message="No schedules yet" /> : (
          <Table headers={['Session', 'Trainer', 'Day', 'Time', 'Enrollment']}
            rows={schedules.map(s => {
              const pct = Math.round((s.enrolled / s.capacity) * 100);
              return (
                <tr key={s._id}>
                  <Td><strong style={{ color: 'var(--white)' }}>{s.title}</strong></Td>
                  <Td>{s.trainer?.name || '—'}</Td>
                  <Td>{s.day}</Td>
                  <Td mono>{s.slot}</Td>
                  <Td>
                    {s.enrolled}/{s.capacity}
                    <div style={{ height: 3, background: 'var(--steel)', borderRadius: 2, marginTop: 4, width: 80 }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: pct > 80 ? 'var(--danger)' : 'var(--success)', borderRadius: 2 }} />
                    </div>
                  </Td>
                </tr>
              );
            })}
          />
        )}
      </div>
    </div>
  );
}

// ─── ID Validation ────────────────────────────────────────────────
function ValidateID() {
  const [query,   setQuery]   = useState('');
  const [result,  setResult]  = useState(null);
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const validate = async () => {
    if (!query) return;
    setLoading(true); setError(''); setResult(null);
    try {
      const res = await api.get(`/members/validate/${query}`);
      setResult(res.data);
    } catch { setError('Member not found. ID invalid or not registered.'); }
    finally   { setLoading(false); }
  };

  const fmt = d => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
  const planColor = { Basic: 'gray', Standard: 'blue', Premium: 'orange' };

  return (
    <div className="fade-in">
      <PageHeader title="ID VALIDATION" subtitle="// Membership Verification" />
      <div style={{ padding: '28px 36px' }}>
        <Card style={{ maxWidth: 440, marginBottom: 24 }}>
          <CardTitle>Validate Student ID</CardTitle>
          <FormGroup label="Roll Number / USN">
            <input placeholder="CS21001" value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => e.key === 'Enter' && validate()} />
          </FormGroup>
          <Btn onClick={validate} disabled={loading}>{loading ? 'Checking…' : 'Validate →'}</Btn>
        </Card>

        {error && <Alert message={error} type="danger" />}

        {result && (
          <div className="fade-in" style={{ background: 'linear-gradient(135deg,var(--iron),var(--steel))', border: '1px solid var(--border)', borderRadius: 8, padding: 28, maxWidth: 340, position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: -30, right: -30, width: 120, height: 120, background: 'var(--accent)', borderRadius: '50%', opacity: 0.04 }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
              <div>
                <div style={{ fontFamily: 'Bebas Neue,sans-serif', fontSize: '1.1rem', letterSpacing: 3 }}>GYM<span style={{ color: 'var(--accent)' }}>KHANA</span></div>
                <div style={{ fontSize: 10, letterSpacing: 2, color: 'var(--muted)', fontFamily: 'Space Mono,monospace' }}>MEMBER CARD</div>
              </div>
              <Badge variant="green">✓ Valid</Badge>
            </div>
            <div style={{ width: 48, height: 48, background: 'var(--accent)', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Bebas Neue,sans-serif', fontSize: '1.5rem', color: 'var(--black)', marginBottom: 12 }}>
              {result.name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)}
            </div>
            <div style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 4 }}>{result.name}</div>
            <div style={{ fontFamily: 'Space Mono,monospace', fontSize: 11, color: 'var(--muted)', letterSpacing: 2, marginBottom: 16 }}>{result.rollNo || '—'}</div>
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 16, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 12, color: 'var(--muted)' }}>
              <div><div style={{ color: 'var(--white)', fontWeight: 600 }}>{result.dept || '—'}</div>Dept</div>
              <div><div style={{ color: 'var(--white)', fontWeight: 600 }}>{result.year || '—'}</div>Year</div>
              <div><div style={{ color: 'var(--white)', fontWeight: 600 }}><Badge variant={planColor[result.plan] || 'gray'}>{result.plan}</Badge></div>Plan</div>
              <div><div style={{ color: 'var(--white)', fontWeight: 600 }}>{fmt(result.createdAt)}</div>Joined</div>
              <div><div style={{ color: 'var(--white)', fontWeight: 600 }}>{result.phone || '—'}</div>Phone</div>
              <div><div style={{ color: result.passwordChanged ? 'var(--success)' : 'var(--accent2)', fontWeight: 600 }}>{result.passwordChanged ? '✓ Changed' : '⚠ Default'}</div>Password</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Settings (Admin changes own password) ────────────────────────
function Settings() {
  return (
    <div className="fade-in">
      <PageHeader title="SETTINGS" subtitle="// Account & Security" />
      <div style={{ padding: '28px 36px', maxWidth: 480 }}>
        <ChangePassword />
      </div>
    </div>
  );
}

// ─── Admin Shell ──────────────────────────────────────────────────
export default function AdminDashboard() {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar links={adminLinks} />
      <main style={{ flex: 1, overflow: 'auto', background: 'var(--black)' }}>
        <Routes>
          <Route index              element={<Overview />}       />
          <Route path="members"     element={<Members />}        />
          <Route path="import"      element={<ImportStudents />} />  {/* NEW */}
          <Route path="trainers"    element={<Trainers />}       />
          <Route path="attendance"  element={<AttendanceLog />}  />
          <Route path="schedules"   element={<Schedules />}      />
          <Route path="validate"    element={<ValidateID />}     />
          <Route path="settings"    element={<Settings />}       />  {/* NEW */}
          <Route path="*"           element={<Navigate to="/admin" replace />} />
        </Routes>
      </main>
    </div>
  );
}
