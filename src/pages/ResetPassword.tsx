import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, Eye, EyeOff, CheckCircle, XCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [sessionReady, setSessionReady] = useState(false);
  const [sessionError, setSessionError] = useState(false);

  useEffect(() => {
    const hashParams = new URLSearchParams(window.location.hash.substring(1));
    const accessToken = hashParams.get('access_token');
    const refreshToken = hashParams.get('refresh_token');
    const type = hashParams.get('type');

    if (type === 'recovery' && accessToken) {
      supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken || '',
      }).then(({ error }) => {
        if (error) {
          setSessionError(true);
        } else {
          setSessionReady(true);
          window.history.replaceState(null, '', window.location.pathname);
        }
      });
    } else {
      supabase.auth.getSession().then(({ data }) => {
        if (data.session) {
          setSessionReady(true);
        } else {
          setSessionError(true);
        }
      });
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('Пароль повинен містити щонайменше 6 символів.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Паролі не співпадають. Будь ласка, введіть однаковий пароль в обох полях.');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      setSuccess(true);
      setTimeout(() => {
        navigate('/auth', { replace: true });
      }, 3000);
    } catch (err: any) {
      setError('Не вдалося змінити пароль. Спробуйте запросити посилання ще раз.');
    } finally {
      setLoading(false);
    }
  };

  const inputCls = "w-full px-4 py-3 bg-white/5 border border-sky-500/20 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-sky-500/50 focus:ring-1 focus:ring-sky-500/30 transition-all text-sm pr-12";
  const labelCls = "block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2";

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
            <KeyRound className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Новий пароль
          </h1>
          <p className="text-slate-500 text-sm">PrintHub UA — платформа 3D-друку</p>
        </div>

        <div className="tech-card rounded-2xl overflow-hidden">
          {success ? (
            <div className="p-8 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl mb-5">
                <CheckCircle className="w-8 h-8 text-emerald-400" />
              </div>
              <h2 className="text-xl font-bold text-white mb-3" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                Пароль змінено!
              </h2>
              <p className="text-slate-400 text-sm mb-6">
                Ваш пароль успішно оновлено. Перенаправляємо вас на сторінку входу...
              </p>
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-sky-500 to-emerald-400 rounded-full animate-[progress_3s_linear_forwards]" />
              </div>
            </div>
          ) : sessionError ? (
            <div className="p-8 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-red-500/10 border border-red-500/20 rounded-2xl mb-5">
                <XCircle className="w-8 h-8 text-red-400" />
              </div>
              <h2 className="text-xl font-bold text-white mb-3" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                Посилання недійсне
              </h2>
              <p className="text-slate-400 text-sm mb-6">
                Це посилання для відновлення паролю недійсне або вже використане. Запросіть нове посилання.
              </p>
              <button
                onClick={() => navigate('/auth', { replace: true })}
                className="w-full btn-tech-primary py-3 rounded-xl text-sm"
              >
                Повернутися до входу
              </button>
            </div>
          ) : (
            <div className="p-7">
              <p className="text-slate-400 text-sm mb-6 leading-relaxed">
                Введіть новий пароль та підтвердіть його. Після збереження використовуйте його для входу.
              </p>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className={labelCls}>Новий пароль</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      minLength={6}
                      className={inputCls}
                      placeholder="Мінімум 6 символів"
                      autoComplete="new-password"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-sky-400 transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Підтвердьте пароль</label>
                  <div className="relative">
                    <input
                      type={showConfirm ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      minLength={6}
                      className={inputCls}
                      placeholder="Повторіть новий пароль"
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm(!showConfirm)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-sky-400 transition-colors"
                    >
                      {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {confirmPassword && password !== confirmPassword && (
                    <p className="mt-2 text-xs text-red-400">Паролі не співпадають</p>
                  )}
                  {confirmPassword && password === confirmPassword && confirmPassword.length >= 6 && (
                    <p className="mt-2 text-xs text-emerald-400 flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> Паролі співпадають
                    </p>
                  )}
                </div>

                {error && (
                  <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
                    <p className="text-xs text-red-400">{error}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading || !sessionReady}
                  className="w-full btn-tech-primary py-4 rounded-xl text-base disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <KeyRound className="w-4 h-4" />
                  {loading ? 'Збереження...' : 'Зберегти новий пароль'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
