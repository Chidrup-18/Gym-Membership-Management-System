import { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import PageHeader from '../components/PageHeader';
import { Btn, Card, CardTitle, StatCard, Badge, Alert, Table, Td, Spinner, Empty } from '../components/UI';
import ChangePassword from '../components/ChangePassword';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const memberLinks = [
  { to: '/member',            label: 'Dashboard',  icon: '◈' },
  { to: '/member/attendance', label: 'Attendance', icon: '▦' },
  { to: '/member/trainers',   label: 'Trainers',   icon: '◉' },
  { to: '/member/schedules',  label: 'Schedules',  icon: '◑' },
  { to: '/member/profile',    label: 'Profile',    icon: '◎' },
  { to: '/member/password',   label: 'Password',   icon: '🔑' }, // NEW
];

// ─── Home ─────────────────────────────────────────────────────────
function Home() {
  const { user } = useAuth();
  const [att,      setAtt]      = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [alert,    setAlert]    = useState(null);
  const [loading,  setLoading]  = useState(true);

  const today   = new Date().toISOString().split('T')[0];
  const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate() - 7);

  useEffect(() => {
    Promise.all([api.get('/attendance/me'), api.get('/trainers'), api.get('/schedules')])
      .then(([a, t, s]) => { setAtt(a.data); setTrainers(t.data); setSessions(s.data); })
      .finally(() => setLoading(false));
  }, []);

  const weekCount = att.filter(a => new Date(a.date) >= weekAgo).length;

  return (
    <div className="fade-in">
      <PageHeader
        title={`WELCOME, ${user?.name?.split(' ')[0]?.toUpperCase()}`}
        subtitle={`// ${new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}`}
      />
      <div style={{ padding: '28px 36px' }}>
        {/* First-time password warning */}
        {!user?.passwordChanged && (
          <div style={{ background: 'rgba(232,255,71,0.08)', border: '1px solid rgba(232,255,71,0.4)', borderRadius: 4, padding: '12px 18px', marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 13, color: 'var(--accent)' }}>⚡ You are using your default USN password. Please change it for security.</span>
            <Btn size="sm" onClick={() => window.location.href = '/member/password'}>Change Now →</Btn>
          </div>
        )}

        {alert && <Alert message={alert.msg} type={alert.type} />}

        {loading ? <Spinner /> : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 16, marginBottom: 28 }}>
              <StatCard label="Total Sessions" value={att.length}           sub="This semester"      color="accent" />
              <StatCard label="This Week"      value={weekCount}            sub="Check-ins"          color="blue"   />
              <StatCard label="My Plan"        value={user?.plan || 'Basic'} sub="Active membership" color="green"  />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              <Card>
                <CardTitle>Available Trainers Now</CardTitle>
                {trainers.filter(t => t.available).map(t => (
                  <div key={t._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ width: 32, height: 32, background: 'var(--accent)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Bebas Neue,sans-serif', color: 'var(--black)', fontSize: 13, flexShrink: 0 }}>
                      {t.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{t.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--muted)' }}>{t.specialty}</div>
                    </div>
                    <Badge variant="green">Online</Badge>
                  </div>
                ))}
                {!trainers.filter(t => t.available).length && <div style={{ color: 'var(--muted)', fontSize: 13 }}>No trainers online now.</div>}
              </Card>
              <Card>
                <CardTitle>Upcoming Sessions</CardTitle>
                {sessions.slice(0, 4).map(s => (
                  <div key={s._id} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--white)' }}>{s.title}</div>
                    <div style={{ fontSize: 11, color: 'var(--muted)', fontFamily: 'Space Mono,monospace' }}>{s.day} · {s.slot} · {s.trainer?.name}</div>
                  </div>
                ))}
                {!sessions.length && <div style={{ color: 'var(--muted)', fontSize: 13 }}>No sessions available.</div>}
              </Card>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Attendance ────────────────────────────────────────────────────
function AttendanceHistory() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { api.get('/attendance/me').then(r => setRecords(r.data)).finally(() => setLoading(false)); }, []);
  const fmt = d => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  return (
    <div className="fade-in">
      <PageHeader title="ATTENDANCE" subtitle="// My Visit History" />
      <div style={{ padding: '28px 36px' }}>
        {loading ? <Spinner /> : !records.length ? <Empty message="No check-ins yet. Hit the gym!" /> : (
          <>
            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 24 }}>
              {records.map(r => (
                <div key={r._id} title={`${r.date} – ${r.checkin}`} style={{ width: 14, height: 14, borderRadius: 2, background: 'var(--success)' }} />
              ))}
            </div>
            <Table headers={['Date', 'Check-in Time', 'Status']}
              rows={records.map(r => (
                <tr key={r._id}>
                  <Td>{fmt(r.date)}</Td>
                  <Td mono>{r.checkin}</Td>
                  <Td><Badge variant="green">Present</Badge></Td>
                </tr>
              ))}
            />
          </>
        )}
      </div>
    </div>
  );
}

// ─── Trainers ──────────────────────────────────────────────────────
function Trainers() {
  const [trainers, setTrainers] = useState([]);
  const [loading,  setLoading]  = useState(true);
  useEffect(() => { api.get('/trainers').then(r => setTrainers(r.data)).finally(() => setLoading(false)); }, []);
  const ini = n => n?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  return (
    <div className="fade-in">
      <PageHeader title="TRAINERS" subtitle="// Meet Your Coaches" />
      <div style={{ padding: '28px 36px' }}>
        {loading ? <Spinner /> : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: 16 }}>
            {trainers.map(t => (
              <div key={t._id} style={{ background: 'var(--charcoal)', border: '1px solid var(--border)', borderTop: `2px solid ${t.available ? 'var(--success)' : 'var(--ash)'}`, borderRadius: 4, padding: '24px 20px', textAlign: 'center' }}>
                <div style={{ width: 56, height: 56, background: 'linear-gradient(135deg,var(--accent),var(--blue))', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Bebas Neue,sans-serif', fontSize: '1.4rem', color: 'var(--black)', margin: '0 auto 14px' }}>{ini(t.name)}</div>
                <h4 style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>{t.name}</h4>
                <p style={{ fontSize: 11, color: 'var(--muted)', letterSpacing: 1, textTransform: 'uppercase', fontFamily: 'Space Mono,monospace', marginBottom: 10 }}>{t.specialty || '—'}</p>
                <Badge variant={t.available ? 'green' : 'gray'}>{t.available ? '● Online' : '○ Offline'}</Badge>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Schedules ─────────────────────────────────────────────────────
function Schedules() {
  const [schedules, setSchedules] = useState([]);
  const [enrolled,  setEnrolled]  = useState(new Set());
  const [loading,   setLoading]   = useState(true);
  const [alert,     setAlert]     = useState(null);

  useEffect(() => {
    Promise.all([
      api.get('/schedules'),
      api.get('/schedules/enrolled/me')
    ])
      .then(([all, myEnrolled]) => {
        setSchedules(all.data);
        setEnrolled(new Set(myEnrolled.data.map(s => s._id)));
      })
      .finally(() => setLoading(false));
  }, []);

  const toggleEnroll = async (scheduleId, isEnrolled) => {
    try {
      const url = `/schedules/${scheduleId}/enroll`;
      
      if (isEnrolled) {
        await api.delete(url);
      } else {
        await api.post(url);
      }

      // Refresh schedules
      const [all, myEnrolled] = await Promise.all([
        api.get('/schedules'),
        api.get('/schedules/enrolled/me')
      ]);
      setSchedules(all.data);
      setEnrolled(new Set(myEnrolled.data.map(s => s._id)));
      setAlert({ msg: isEnrolled ? '✓ Unenrolled from session' : '✓ Enrolled in session', type: 'success' });
    } catch (e) {
      setAlert({ msg: e.response?.data?.message || 'Error', type: 'danger' });
    }
    setTimeout(() => setAlert(null), 3000);
  };

  return (
    <div className="fade-in">
      <PageHeader title="SCHEDULES" subtitle="// Available Sessions" />
      <div style={{ padding: '28px 36px' }}>
        {alert && <Alert message={alert.msg} type={alert.type} />}
        {loading ? <Spinner /> : !schedules.length ? <Empty message="No sessions scheduled yet" /> : (
          <Table headers={['Session', 'Trainer', 'Day', 'Time', 'Status', 'Action']}
            rows={schedules.map(s => {
              const left = s.capacity - s.enrolled;
              const isEnrolled = enrolled.has(s._id);
              return (
                <tr key={s._id}>
                  <Td><strong style={{ color: 'var(--white)' }}>{s.title}</strong></Td>
                  <Td>{s.trainer?.name || '—'}</Td>
                  <Td>{s.day}</Td>
                  <Td mono>{s.slot}</Td>
                  <Td>
                    <Badge variant={isEnrolled ? 'blue' : (left === 0 ? 'danger' : left < 4 ? 'orange' : 'green')}>
                      {isEnrolled ? '✓ Enrolled' : (left === 0 ? 'Full' : `${left} spots`)}
                    </Badge>
                  </Td>
                  <Td>
                    <Btn 
                      size="sm" 
                      variant={isEnrolled ? 'secondary' : 'primary'}
                      onClick={() => toggleEnroll(s._id, isEnrolled)}
                      disabled={!isEnrolled && left === 0}
                    >
                      {isEnrolled ? '✗ Leave' : '+ Enroll'}
                    </Btn>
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

// ─── Profile ───────────────────────────────────────────────────────
function Profile() {
  const { user } = useAuth();
  const [att, setAtt] = useState([]);
  useEffect(() => { api.get('/attendance/me').then(r => setAtt(r.data)); }, []);
  const fmt = d => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
  const planColor = { Basic: 'gray', Standard: 'blue', Premium: 'orange' };
  const ini = n => n?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className="fade-in">
      <PageHeader title="MY PROFILE" subtitle="// Student Information" />
      <div style={{ padding: '28px 36px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* ID Card */}
        <div style={{ background: 'linear-gradient(135deg,var(--iron),var(--steel))', border: '1px solid var(--border)', borderRadius: 8, padding: 28, position: 'relative', overflow: 'hidden', maxWidth: 320 }}>
          <div style={{ position: 'absolute', top: -30, right: -30, width: 120, height: 120, background: 'var(--accent)', borderRadius: '50%', opacity: 0.04 }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
            <div>
              <div style={{ fontFamily: 'Bebas Neue,sans-serif', fontSize: '1.1rem', letterSpacing: 3 }}>GYM<span style={{ color: 'var(--accent)' }}>KHANA</span></div>
              <div style={{ fontSize: 10, letterSpacing: 2, color: 'var(--muted)', fontFamily: 'Space Mono,monospace' }}>STUDENT MEMBER</div>
            </div>
            <Badge variant="green">✓ Active</Badge>
          </div>
          <div style={{ width: 48, height: 48, background: 'var(--accent)', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Bebas Neue,sans-serif', fontSize: '1.5rem', color: 'var(--black)', marginBottom: 12 }}>{ini(user?.name)}</div>
          <div style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 4 }}>{user?.name}</div>
          <div style={{ fontFamily: 'Space Mono,monospace', fontSize: 11, color: 'var(--muted)', letterSpacing: 2, marginBottom: 16 }}>{user?.rollNo || '—'}</div>
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 16, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 12, color: 'var(--muted)' }}>
            <div><div style={{ color: 'var(--white)', fontWeight: 600 }}>{user?.dept || '—'}</div>Dept</div>
            <div><div style={{ color: 'var(--white)', fontWeight: 600 }}>{user?.year || '—'}</div>Year</div>
            <div><div style={{ color: 'var(--white)', fontWeight: 600 }}>{user?.phone || '—'}</div>Phone</div>
            <div><div style={{ color: 'var(--accent)', fontWeight: 600 }}>{att.length}</div>Sessions</div>
          </div>
        </div>

        <Card>
          <CardTitle>Membership Details</CardTitle>
          {[
            ['PLAN',     <Badge variant={planColor[user?.plan] || 'gray'}>{user?.plan || 'Basic'}</Badge>],
            ['EMAIL',    user?.email],
            ['PHONE',    user?.phone || '—'],
            ['STATUS',   <Badge variant="green">Active Member</Badge>],
            ['JOINED',   fmt(user?.createdAt)],
            ['SESSIONS', att.length + ' this semester'],
            ['PASSWORD', <Badge variant={user?.passwordChanged ? 'green' : 'orange'}>{user?.passwordChanged ? '✓ Secured' : '⚠ Still Default'}</Badge>],
          ].map(([k, v]) => (
            <div key={k} style={{ display: 'flex', gap: 16, padding: '12px 0', borderBottom: '1px solid var(--border)', alignItems: 'center' }}>
              <span style={{ fontFamily: 'Space Mono,monospace', fontSize: 10, letterSpacing: 2, color: 'var(--accent)', width: 90, flexShrink: 0 }}>{k}</span>
              <span style={{ fontSize: 13, color: 'var(--silver)' }}>{v}</span>
            </div>
          ))}
          {!user?.passwordChanged && (
            <div style={{ marginTop: 16 }}>
              <Btn size="sm" onClick={() => window.location.href = '/member/password'}>🔑 Change Password →</Btn>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

// ─── Change Password Page ──────────────────────────────────────────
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

// ─── Member Shell ──────────────────────────────────────────────────
export default function MemberDashboard() {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar links={memberLinks} />
      <main style={{ flex: 1, overflow: 'auto', background: 'var(--black)' }}>
        <Routes>
          <Route path=""           element={<Home />}            />
          <Route path="attendance" element={<AttendanceHistory />} />
          <Route path="trainers"   element={<Trainers />}        />
          <Route path="schedules"  element={<Schedules />}       />
          <Route path="profile"    element={<Profile />}         />
          <Route path="password"   element={<PasswordPage />}    />  {/* NEW */}
          <Route path="*"          element={<Navigate to="/member" replace />} />
        </Routes>
      </main>
    </div>
  );
}
