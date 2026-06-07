export default function PageHeader({ title, subtitle, action }) {
  return (
    <div style={{
      padding: '28px 36px', borderBottom: '1px solid var(--border)',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    }}>
      <div>
        <div style={{ fontFamily: 'Bebas Neue,sans-serif', fontSize: '1.8rem', letterSpacing: 1 }}>{title}</div>
        {subtitle && <div style={{ fontSize: 11, color: 'var(--muted)', letterSpacing: 2, marginTop: 4, fontFamily: 'Space Mono,monospace' }}>{subtitle}</div>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}
