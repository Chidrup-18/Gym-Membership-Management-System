import { useNavigate } from 'react-router-dom';

export default function Landing() {
  const navigate = useNavigate();

  const plans = [
    { name: 'Basic',    icon: '⚡', features: ['Gym Floor Access', 'Basic Equipment', 'Locker Room'] },
    { name: 'Standard', icon: '🔥', features: ['Gym + Cardio Zone', 'Trainer Guidance', 'Group Classes', 'Locker Room'], featured: false },
    { name: 'Premium',  icon: '👑', features: ['Personal Trainer', 'Diet Consultation', 'All Equipment', 'Priority Booking', 'Full Access'], featured: true },
  ];

  return (
    <div style={{ background: 'var(--black)', minHeight: '100vh' }}>

      {/* Navbar */}
      <nav style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '20px 8vw', borderBottom: '1px solid var(--border)',
        background: 'rgba(10,10,10,0.9)', backdropFilter: 'blur(20px)',
        position: 'sticky', top: 0, zIndex: 100,
      }}>
        <div style={{ fontFamily: 'Bebas Neue,sans-serif', fontSize: '1.6rem', letterSpacing: 3 }}>
          GYM<span style={{ color: 'var(--accent)' }}>KHANA</span>
        </div>
        <button
          onClick={() => navigate('/login')}
          style={{ padding: '10px 24px', background: 'var(--accent)', border: 'none', borderRadius: 4, color: 'var(--black)', fontWeight: 700, cursor: 'pointer', fontSize: 13 }}
        >Login →</button>
      </nav>

      {/* Hero */}
      <section style={{ position: 'relative', minHeight: '90vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '60px 8vw', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', right: '-2vw', top: '50%', transform: 'translateY(-50%)', fontFamily: 'Bebas Neue,sans-serif', fontSize: 'clamp(8rem,18vw,22rem)', color: 'rgba(255,255,255,0.02)', lineHeight: 1, pointerEvents: 'none', userSelect: 'none' }}>GYM</div>

        {/* Badge */}
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(232,255,71,0.1)', border: '1px solid rgba(232,255,71,0.3)', color: 'var(--accent)', fontFamily: 'Space Mono,monospace', fontSize: 11, letterSpacing: 2, padding: '6px 14px', borderRadius: 2, marginBottom: 28, width: 'fit-content' }}>
          <span style={{ width: 6, height: 6, background: 'var(--accent)', borderRadius: '50%', display: 'inline-block', animation: 'pulse 2s infinite' }} />
          College Fitness Center · Est. 2018
        </div>

        <h1 style={{ fontFamily: 'Bebas Neue,sans-serif', fontSize: 'clamp(3rem,8vw,7rem)', lineHeight: 1, marginBottom: 12 }}>
          WHERE BODY<br />BREAKS &<br /><span style={{ color: 'var(--accent)' }}>BUILDS</span>
        </h1>
        <p style={{ fontFamily: 'Bebas Neue,sans-serif', fontSize: 'clamp(1.1rem,2.5vw,1.8rem)', color: 'var(--muted)', letterSpacing: 4, marginBottom: 20 }}>GYMKHANA FITNESS CENTER</p>
        <p style={{ color: 'var(--silver)', maxWidth: 460, fontSize: 16, marginBottom: 36, lineHeight: 1.7 }}>
          Your college gym — free for all enrolled students. Track attendance, book trainers, manage your fitness journey.
        </p>

        {/* Stats */}
        <div style={{ display: 'flex', gap: 48, marginBottom: 36 }}>
          {[['3', 'Trainers'], ['5+', 'Schedules'], ['FREE', 'For Students']].map(([num, label]) => (
            <div key={label}>
              <div style={{ fontFamily: 'Bebas Neue,sans-serif', fontSize: '2.2rem', color: 'var(--accent)', lineHeight: 1 }}>{num}</div>
              <div style={{ fontSize: 11, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--muted)', fontFamily: 'Space Mono,monospace' }}>{label}</div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={() => navigate('/login')} style={{ padding: '14px 28px', background: 'var(--accent)', border: 'none', borderRadius: 4, color: 'var(--black)', fontWeight: 700, cursor: 'pointer', fontSize: 14 }}>Get Started →</button>
          <button onClick={() => document.getElementById('plans').scrollIntoView({ behavior: 'smooth' })} style={{ padding: '14px 28px', background: 'transparent', border: '1px solid var(--border)', borderRadius: 4, color: 'var(--white)', cursor: 'pointer', fontSize: 14 }}>View Plans</button>
        </div>

        <style>{`@keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.4;transform:scale(.8)} }`}</style>
      </section>

      {/* Plans */}
      <section id="plans" style={{ padding: '80px 8vw', borderTop: '1px solid var(--border)' }}>
        <div style={{ fontFamily: 'Space Mono,monospace', fontSize: 11, letterSpacing: 3, textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 16 }}>// Membership Tiers</div>
        <h2 style={{ fontFamily: 'Bebas Neue,sans-serif', fontSize: 'clamp(2rem,4vw,3.5rem)', marginBottom: 48 }}>TRAINING <span style={{ color: 'var(--muted)' }}>PLANS</span></h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px,1fr))', gap: 2, background: 'var(--border)', border: '1px solid var(--border)' }}>
          {plans.map(p => (
            <div key={p.name} style={{ background: p.featured ? 'var(--accent)' : 'var(--charcoal)', padding: '40px 32px', transition: 'background 0.3s' }}>
              <div style={{ fontSize: '2rem', marginBottom: 20 }}>{p.icon}</div>
              <h3 style={{ fontFamily: 'Bebas Neue,sans-serif', fontSize: '1.4rem', marginBottom: 8, color: p.featured ? 'var(--black)' : 'var(--white)' }}>{p.name}</h3>
              <div style={{ fontFamily: 'Bebas Neue,sans-serif', fontSize: '2rem', color: p.featured ? 'var(--black)' : 'var(--accent)', marginBottom: 20 }}>FREE</div>
              {p.features.map(f => (
                <div key={f} style={{ display: 'flex', gap: 8, fontSize: 13, color: p.featured ? 'var(--black)' : 'var(--silver)', padding: '6px 0', borderBottom: `1px solid ${p.featured ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.05)'}` }}>
                  <span style={{ color: p.featured ? 'var(--black)' : 'var(--accent)' }}>→</span> {f}
                </div>
              ))}
            </div>
          ))}
        </div>
        <p style={{ textAlign: 'center', color: 'var(--muted)', fontSize: 12, marginTop: 20, fontFamily: 'Space Mono,monospace' }}>
          // All plans are free for enrolled students. Contact admin to upgrade.
        </p>
      </section>

      {/* Footer */}
      <footer style={{ background: 'var(--charcoal)', borderTop: '1px solid var(--border)', padding: '40px 8vw', textAlign: 'center' }}>
        <div style={{ fontFamily: 'Bebas Neue,sans-serif', fontSize: '2rem', letterSpacing: 4, marginBottom: 8 }}>GYM<span style={{ color: 'var(--accent)' }}>KHANA</span></div>
        <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 6 }}>College Fitness Center · Ground Floor, Sports Block</p>
        <p style={{ fontFamily: 'Space Mono,monospace', fontSize: 11, color: 'var(--ash)', letterSpacing: 1 }}>gym@college.edu · +91 98765 43210</p>
        <div style={{ borderTop: '1px solid var(--border)', marginTop: 24, paddingTop: 16 }}>
          <p style={{ fontSize: 11, color: 'var(--ash)' }}>© 2025 Gymkhana · Free for all enrolled students</p>
        </div>
      </footer>
    </div>
  );
}
