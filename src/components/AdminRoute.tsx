import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070b14] flex items-center justify-center">
        <div className="text-slate-500">Завантаження...</div>
      </div>
    );
  }

  if (!user || profile?.user_type !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
