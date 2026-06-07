import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Landing         from './pages/Landing';
import Login           from './pages/Login';
import AdminDashboard  from './pages/AdminDashboard';
import MemberDashboard from './pages/MemberDashboard';
import TrainerDashboard from './pages/TrainerDashboard';

// ─── Protected Route ─────────────────────────────────────────────
// ─── Protected Route Component ─────────────────────────────────────
function Protected({ role, children }) {
  const { user, loading } = useAuth();

  // 1. While checking auth, show the pulse loader
  if (loading) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--black)' }}>
      <div style={{ fontFamily:'Bebas Neue,sans-serif', fontSize:'2rem', letterSpacing:4, color:'var(--accent)', animation:'pulse 1.5s infinite' }}>
        GYM<span style={{color:'var(--white)'}}>KHANA</span>
      </div>
      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:.3}}`}</style>
    </div>
  );

  // 2. If no user, send to login
  if (!user) return <Navigate to="/login" />;

  // 3. If user has the wrong role (e.g. member trying to access /admin), send them to their own dashboard
  if (role && user.role !== role) return <Navigate to={`/${user.role}`} />;

  // 4. Everything is fine, show the dashboard
  return children;
}

// ─── App Routes (Keep this AFTER the Protected function) ───────────
function AppRoutes() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/"      element={<Landing />} />
      <Route path="/login" element={user ? <Navigate to={`/${user.role}`} /> : <Login />} />

      {/* These lines use the "Protected" component defined above */}
      <Route path="/admin/*"   element={<Protected role="admin">  <AdminDashboard />  </Protected>} />
      <Route path="/trainer/*" element={<Protected role="trainer"><TrainerDashboard /></Protected>} />
      <Route path="/member/*"  element={<Protected role="member"> <MemberDashboard /> </Protected>} />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
