import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Cpu, Loader } from 'lucide-react';

export default function AuthCallback() {
  const navigate = useNavigate();

  useEffect(() => {
    const handleCallback = async () => {
      const hashParams = new URLSearchParams(window.location.hash.substring(1));
      const type = hashParams.get('type');
      const accessToken = hashParams.get('access_token');

      if (type === 'recovery' && accessToken) {
        navigate(`/reset-password${window.location.hash}`, { replace: true });
        return;
      }

      await supabase.auth.getSession();
      navigate('/', { replace: true });
    };

    handleCallback();
  }, [navigate]);

  return (
    <div
      className="min-h-screen relative flex items-center justify-center py-12"
      style={{ backgroundImage: "url('https://images.pexels.com/photos/3862132/pexels-photo-3862132.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop')", backgroundSize: 'cover', backgroundPosition: 'center' }}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/70 to-black/80" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,rgba(14,165,233,0.10)_0%,transparent_60%)]" />

      <div className="relative w-full max-w-md mx-auto px-4 sm:px-6">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-sky-500 to-cyan-400 rounded-2xl mb-5 shadow-[0_0_25px_rgba(56,189,248,0.4)]">
            <Cpu className="w-7 h-7 text-white" />
          </div>
          <p className="text-slate-500 text-sm">PrintHub UA — платформа 3D-друку</p>
        </div>

        <div className="tech-card rounded-2xl p-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-sky-500/10 border border-sky-500/20 rounded-2xl mb-5">
            <Loader className="w-8 h-8 text-sky-400 animate-spin" />
          </div>
          <h2 className="text-xl font-bold text-white mb-3" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Завантаження...
          </h2>
          <p className="text-slate-400 text-sm">
            Будь ласка, зачекайте
          </p>
        </div>
      </div>
    </div>
  );
}
