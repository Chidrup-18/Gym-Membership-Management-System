import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Btn, Alert, FormGroup, Card, CardTitle } from './UI';
import api from '../utils/api';

// Drop this component into any dashboard page.
// Props:
//   onSuccess(updatedUser) — optional callback after password changed
export default function ChangePassword({ onSuccess }) {
  const { user } = useAuth();
  const isFirstTime = !user?.passwordChanged;

  const [form, setForm] = useState({
    currentPassword: '',
    newPassword:     '',
    confirmPassword: '',
  });
  const [alert,   setAlert]   = useState(null);
  const [loading, setLoading] = useState(false);
  const [done,    setDone]    = useState(false);

  // Password strength helper
  const strength = (p) => {
    if (!p || p.length < 6)  return { label: 'Too Short', color: 'var(--danger)',  pct: 15 };
    if (p.length < 8)         return { label: 'Weak',      color: 'var(--accent2)', pct: 35 };
    if (p.length < 12)        return { label: 'Good',      color: 'var(--blue)',    pct: 65 };
    return                           { label: 'Strong',    color: 'var(--success)', pct: 100 };
  };
  const str = strength(form.newPassword);

  const submit = async () => {
    setAlert(null);

    if (!form.newPassword)
      return setAlert({ msg: 'New password is required', type: 'danger' });
    if (form.newPassword.length < 6)
      return setAlert({ msg: 'Password must be at least 6 characters', type: 'danger' });
    if (form.newPassword !== form.confirmPassword)
      return setAlert({ msg: 'Passwords do not match', type: 'danger' });
    if (!isFirstTime && !form.currentPassword)
      return setAlert({ msg: 'Please enter your current password', type: 'danger' });

    setLoading(true);
    try {
      const res = await api.post('/auth/change-password', {
        currentPassword: form.currentPassword,
        newPassword:     form.newPassword,
      });

      // Store fresh token so user stays logged in
      if (res.data.token) localStorage.setItem('token', res.data.token);

      setAlert({ msg: '✓ Password changed successfully!', type: 'success' });
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setDone(true);
      if (onSuccess) onSuccess(res.data.user);
    } catch (e) {
      setAlert({ msg: e.response?.data?.message || 'Failed to change password', type: 'danger' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardTitle>{isFirstTime ? 'Set Your Password' : 'Change Password'}</CardTitle>

      {/* First-time warning banner */}
      {isFirstTime && (
        <div style={{
          background: 'rgba(232,255,71,0.08)', border: '1px solid rgba(232,255,71,0.3)',
          borderRadius: 4, padding: '12px 16px', marginBottom: 20,
          fontSize: 13, color: 'var(--accent)', lineHeight: 1.6,
        }}>
          ⚡ You are currently using your <strong>USN as your default password</strong>.
          Please set a personal password now.
        </div>
      )}

      <Alert message={alert?.msg} type={alert?.type} />

      {done ? (
        <div style={{ textAlign: 'center', padding: '24px 0' }}>
          <div style={{ fontSize: 40, marginBottom: 10 }}>✅</div>
          <div style={{ fontFamily: 'Bebas Neue,sans-serif', fontSize: '1.4rem', color: 'var(--success)', marginBottom: 6 }}>Password Updated!</div>
          <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 20 }}>Your account is now secured with your new password.</div>
          <Btn variant="outline" size="sm" onClick={() => { setDone(false); setAlert(null); }}>Change Again</Btn>
        </div>
      ) : (
        <>
          {/* Only show current-password field if they've already set one before */}
          {!isFirstTime && (
            <FormGroup label="Current Password">
              <input
                type="password"
                placeholder="Enter your current password"
                value={form.currentPassword}
                onChange={e => setForm({ ...form, currentPassword: e.target.value })}
              />
            </FormGroup>
          )}

          <FormGroup label="New Password">
            <input
              type="password"
              placeholder="Minimum 6 characters"
              value={form.newPassword}
              onChange={e => setForm({ ...form, newPassword: e.target.value })}
            />
          </FormGroup>

          {/* Strength bar */}
          {form.newPassword.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: 10, color: 'var(--muted)', fontFamily: 'Space Mono,monospace', letterSpacing: 1 }}>STRENGTH</span>
                <span style={{ fontSize: 10, color: str.color,  fontFamily: 'Space Mono,monospace', fontWeight: 700 }}>{str.label}</span>
              </div>
              <div style={{ height: 3, background: 'var(--steel)', borderRadius: 2 }}>
                <div style={{ height: '100%', borderRadius: 2, width: `${str.pct}%`, background: str.color, transition: 'all 0.3s' }} />
              </div>
            </div>
          )}

          <FormGroup label="Confirm New Password">
            <input
              type="password"
              placeholder="Repeat new password"
              value={form.confirmPassword}
              onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
              onKeyDown={e => e.key === 'Enter' && submit()}
              style={{ borderColor: form.confirmPassword && form.confirmPassword !== form.newPassword ? 'var(--danger)' : undefined }}
            />
            {form.confirmPassword && form.confirmPassword !== form.newPassword && (
              <div style={{ fontSize: 11, color: 'var(--danger)', marginTop: 5 }}>Passwords do not match</div>
            )}
          </FormGroup>

          <Btn onClick={submit} disabled={loading} style={{ marginTop: 4 }}>
            {loading ? 'Saving…' : isFirstTime ? 'Set Password →' : 'Update Password →'}
          </Btn>
        </>
      )}
    </Card>
  );
}
