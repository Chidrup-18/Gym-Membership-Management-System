import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';

const initials = (name = '') => name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

export default function Sidebar({ links }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside style={{
      background: 'var(--charcoal)', borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column',
      width: 240, minHeight: '100vh', position: 'sticky', top: 0,
    }}>
      {/* Logo */}
      <div style={{ padding: '28px 24px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ fontFamily: 'Bebas Neue,sans-serif', fontSize: '1.4rem', letterSpacing: 3 }}>
          GYM<span style={{ color: 'var(--accent)' }}>KHANA</span>
        </div>
        <div style={{ fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--muted)', fontFamily: 'Space Mono,monospace', marginTop: 4 }}>
          {user?.role === 'admin' ? 'Admin Panel' : user?.role === 'trainer' ? 'Trainer Panel' : 'Member Portal'}
        </div>
      </div>

      {/* Nav */}
      {/* Inside Sidebar.jsx Nav section */}
<nav style={{ padding: '16px 0', flex: 1 }}>
  {links.map((link) => {
    const isActive = pathname === link.to; // Strict matching
    return (
      <div
        key={link.to}
        onClick={() => navigate(link.to)}
        style={{
          padding: '12px 24px',
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          cursor: 'pointer',
          background: isActive ? 'rgba(232, 255, 71, 0.05)' : 'transparent',
          borderLeft: `3px solid ${isActive ? 'var(--accent)' : 'transparent'}`,
          color: isActive ? 'var(--white)' : 'var(--muted)',
          transition: 'all 0.2s',
        }}
      >
        <span style={{ fontSize: 18, color: isActive ? 'var(--accent)' : 'var(--ash)' }}>{link.icon}</span>
        <span style={{ fontSize: 13, fontWeight: isActive ? 600 : 400, letterSpacing: 0.5 }}>{link.label}</span>
      </div>
    );
  })}
</nav>

      {/* Footer */}
      <div style={{ padding: '20px 24px', borderTop: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
          <div style={{
            width: 36, height: 36, background: 'var(--accent)', borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'Bebas Neue,sans-serif', color: 'var(--black)', fontSize: 16, flexShrink: 0,
          }}>{initials(user?.name)}</div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600 }}>{user?.name?.split(' ')[0]}</div>
            <div style={{ fontSize: 10, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 1 }}>{user?.role}</div>
          </div>
        </div>
        <button
          onClick={handleLogout}
          style={{
            width: '100%', padding: '8px 16px', background: 'transparent',
            border: '1px solid var(--border)', borderRadius: 4, color: 'var(--muted)',
            cursor: 'pointer', fontSize: 12, fontFamily: 'DM Sans,sans-serif',
            transition: 'all 0.2s'
          }}
          onMouseEnter={e => { e.target.style.borderColor = 'var(--danger)'; e.target.style.color = 'var(--danger)'; }}
          onMouseLeave={e => { e.target.style.borderColor = 'var(--border)'; e.target.style.color = 'var(--muted)'; }}
        >Sign Out</button>
      </div>
    </aside>
  );
}
