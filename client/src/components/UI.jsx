import React from 'react';

// ─── BUTTON ──────────────────────────────────────────────────────
export const Btn = ({ children, variant = 'primary', size = 'md', style = {}, ...props }) => {
  const base = {
    display: 'inline-flex', alignItems: 'center', gap: 8,
    border: 'none', borderRadius: 4, cursor: 'pointer',
    fontFamily: 'DM Sans, sans-serif', fontWeight: 600,
    letterSpacing: 0.5, transition: 'all 0.2s', whiteSpace: 'nowrap',
    padding: size === 'sm' ? '8px 16px' : '12px 24px',
    fontSize: size === 'sm' ? 12 : 14,
  };
  const variants = {
    primary: { background: 'var(--accent)', color: 'var(--black)' },
    outline:  { background: 'transparent', color: 'var(--white)', border: '1px solid var(--border)' },
    danger:   { background: 'var(--danger)', color: '#fff' },
    success:  { background: 'var(--success)', color: 'var(--black)' },
    ghost:    { background: 'rgba(255,255,255,0.05)', color: 'var(--silver)' },
  };
  return <button style={{ ...base, ...variants[variant], ...style }} {...props}>{children}</button>;
};

// ─── CARD ────────────────────────────────────────────────────────
export const Card = ({ children, style = {} }) => (
  <div style={{
    background: 'var(--charcoal)', border: '1px solid var(--border)',
    borderRadius: 4, padding: 24, ...style
  }}>
    {children}
  </div>
);

// ─── CARD TITLE ──────────────────────────────────────────────────
export const CardTitle = ({ children }) => (
  <div style={{
    fontSize: 11, letterSpacing: 2, textTransform: 'uppercase',
    color: 'var(--muted)', fontFamily: 'Space Mono, monospace',
    marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8
  }}>
    <span style={{ color: 'var(--accent)' }}>//</span> {children}
  </div>
);

// ─── STAT CARD ───────────────────────────────────────────────────
export const StatCard = ({ label, value, sub, color = 'accent' }) => {
  const colors = { accent: 'var(--accent)', blue: 'var(--blue)', orange: 'var(--accent2)', green: 'var(--success)' };
  return (
    <div style={{
      background: 'var(--charcoal)', border: '1px solid var(--border)',
      borderRadius: 4, padding: 24, position: 'relative', overflow: 'hidden',
      borderTop: `2px solid ${colors[color]}`
    }}>
      <div style={{ fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--muted)', fontFamily: 'Space Mono,monospace', marginBottom: 8 }}>{label}</div>
      <div style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: '2.4rem', color: 'var(--white)', lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 6 }}>{sub}</div>}
    </div>
  );
};

// ─── BADGE ───────────────────────────────────────────────────────
export const Badge = ({ children, variant = 'gray' }) => {
  const styles = {
    green:  { background: 'rgba(46,213,115,0.15)',  color: 'var(--success)' },
    orange: { background: 'rgba(255,107,53,0.15)',  color: 'var(--accent2)' },
    blue:   { background: 'rgba(78,205,196,0.15)',  color: 'var(--blue)' },
    gray:   { background: 'rgba(255,255,255,0.08)', color: 'var(--muted)' },
    accent: { background: 'rgba(232,255,71,0.15)',  color: 'var(--accent)' },
    danger: { background: 'rgba(255,71,87,0.15)',   color: 'var(--danger)' },
  };
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: '3px 10px', borderRadius: 2,
      fontSize: 11, fontFamily: 'Space Mono,monospace', fontWeight: 700,
      letterSpacing: 0.5, ...styles[variant]
    }}>{children}</span>
  );
};

// ─── ALERT ───────────────────────────────────────────────────────
export const Alert = ({ message, type = 'info' }) => {
  if (!message) return null; // Ensure it returns null if no message
  const colors = {
    danger: '#ff4444',
    success: '#00c851',
    info: '#33b5e5'
  };
  return (
    <div style={{
      padding: '12px 16px',
      borderRadius: 4,
      marginBottom: 20,
      fontSize: 14,
      background: `${colors[type]}22`,
      border: `1px solid ${colors[type]}`,
      color: colors[type],
      fontFamily: 'Space Mono, monospace'
    }}>
      {message}
    </div>
  );
};

// ─── FORM GROUP ──────────────────────────────────────────────────
export const FormGroup = ({ label, children }) => (
  <div style={{ marginBottom: 16 }}>
    {label && <label style={{ display: 'block', fontSize: 11, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--muted)', fontFamily: 'Space Mono,monospace', marginBottom: 8 }}>{label}</label>}
    {children}
  </div>
);

// ─── TABLE WRAPPER ───────────────────────────────────────────────
export const Table = ({ headers, rows }) => (
  <div style={{ overflowX: 'auto', border: '1px solid var(--border)', borderRadius: 4 }}>
    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
      <thead>
        <tr style={{ background: 'var(--steel)', borderBottom: '1px solid var(--border)' }}>
          {headers.map((h, i) => (
            <th key={i} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--muted)', fontFamily: 'Space Mono,monospace', fontWeight: 400 }}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>{rows}</tbody>
    </table>
  </div>
);

export const Td = ({ children, mono = false }) => (
  <td style={{ padding: '13px 16px', fontSize: 13, borderBottom: '1px solid rgba(255,255,255,0.03)', color: 'var(--silver)', fontFamily: mono ? 'Space Mono,monospace' : 'inherit' }}>
    {children}
  </td>
);

// ─── LOADING SPINNER ─────────────────────────────────────────────
export const Spinner = () => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200 }}>
    <div style={{ width: 32, height: 32, border: '2px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
  </div>
);

// ─── EMPTY STATE ─────────────────────────────────────────────────
export const Empty = ({ message = 'No data found' }) => (
  <div style={{ textAlign: 'center', padding: 48, color: 'var(--muted)', fontFamily: 'Space Mono,monospace', fontSize: 13 }}>
    <div style={{ fontSize: 32, marginBottom: 12 }}>◎</div>
    {message}
  </div>
);
