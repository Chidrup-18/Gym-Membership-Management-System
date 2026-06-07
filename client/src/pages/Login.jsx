import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Btn, FormGroup, Alert } from '../components/UI';

export default function Login() {
  const { login }  = useAuth();
  const navigate   = useNavigate();
  const [form,    setForm]    = useState({ email: '', password: '' });
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      if (user && user.role) {
        const routes = { admin: '/admin', trainer: '/trainer', member: '/member' };
        const target = routes[user.role.toLowerCase()];
        if (target) setTimeout(() => navigate(target), 100);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const demoLogins = [
    { label: 'Admin',   email: 'admin@college.edu',    pass: 'admin123' },
    { label: 'Trainer', email: 'trainer1@college.edu', pass: 'train123' },
    { label: 'Student', email: 'student1@college.edu', pass: 'stu123'   },
  ];

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--black)', padding: 20, position: 'relative', overflow: 'hidden',
    }}>
      <div style={{ position: 'absolute', fontFamily: 'Bebas Neue,sans-serif', fontSize: '35vw', color: 'rgba(255,255,255,0.015)', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', pointerEvents: 'none', userSelect: 'none' }}>GYM</div>

      <div style={{ background: 'var(--charcoal)', border: '1px solid var(--border)', borderRadius: 4, padding: '48px 40px', width: '100%', maxWidth: 400, position: 'relative', zIndex: 1 }}>
        <div style={{ position: 'absolute', top: 0, left: 32, right: 32, height: 1, background: 'linear-gradient(90deg,transparent,var(--accent),transparent)' }} />

        <div style={{ fontFamily: 'Bebas Neue,sans-serif', fontSize: '2rem', letterSpacing: 4, textAlign: 'center', marginBottom: 4 }}>
          GYM<span style={{ color: 'var(--accent)' }}>KHANA</span>
        </div>
        <div style={{ textAlign: 'center', fontFamily: 'Space Mono,monospace', fontSize: 11, letterSpacing: 2, color: 'var(--muted)', textTransform: 'uppercase', marginBottom: 36 }}>
          Fitness Management System
        </div>

        <Alert message={error} type="danger" />

        <form onSubmit={handleSubmit}>
          <FormGroup label="College Email">
            <input type="email" placeholder="you@college.edu" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
          </FormGroup>
          <FormGroup label="Password">
            <input type="password" placeholder="••••••••" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
          </FormGroup>
          <Btn type="submit" style={{ width: '100%', justifyContent: 'center', marginTop: 8 }} disabled={loading}>
            {loading ? 'Logging in…' : 'Login →'}
          </Btn>
        </form>

        <div style={{ marginTop: 28, paddingTop: 20, borderTop: '1px solid var(--border)' }}>
          <div style={{ fontFamily: 'Space Mono,monospace', fontSize: 10, letterSpacing: 2, color: 'var(--muted)', textTransform: 'uppercase', marginBottom: 12, textAlign: 'center' }}>Quick Demo Login</div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
            {demoLogins.map(d => (
              // BUG FIX #7: Added type="button" to prevent these from submitting the form.
              // Without it, clicking any demo button triggers handleSubmit with empty fields.
              <button
                key={d.label}
                type="button"
                onClick={() => setForm({ email: d.email, password: d.pass })}
                style={{ padding: '6px 14px', background: 'var(--iron)', border: '1px solid var(--border)', borderRadius: 4, color: 'var(--silver)', fontSize: 12, cursor: 'pointer', fontFamily: 'Space Mono,monospace' }}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <a href="/" style={{ fontSize: 12, color: 'var(--muted)' }}>← Back to home</a>
        </div>
      </div>
    </div>
  );
}
