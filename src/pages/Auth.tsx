import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Cpu, Mail, KeyRound, ArrowLeft, Phone, Eye, EyeOff, } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';

const CITIES = [
  'Київ', 'Харків', 'Одеса', 'Дніпро', 'Львів', 'Запоріжжя',
  'Вінниця', 'Кривий Ріг', 'Миколаїв', 'Херсон', 'Полтава',
  'Чернігів', 'Черкаси', 'Суми', 'Житомир', 'Хмельницький',
  'Рівне', 'Івано-Франківськ', 'Луцьк', 'Ужгород', 'Тернопіль',
  'Чернівці', 'Кропивницький', 'Маріуполь', 'Інше',
];

export default function Auth() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/';
  const prefilledCity = sessionStorage.getItem('selectedCity') || '';

  const { quickRegister, signIn } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>('signin');
  
  const [loading, setLoading] = useState(false);
  const [earlyAccessCount, setEarlyAccessCount] = useState<number | null>(null);

  useEffect(() => {
    const loadCount = async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('id')
        .in('user_type', ['executor', 'both'])
        .eq('early_access', true);
      if (!error && data !== null) {
        setEarlyAccessCount(data.length);
      }
    };
    loadCount();
  }, []);

  const [forgotPhone, setForgotPhone] = useState('');
  const [forgotSent, setForgotSent] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState('');

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const input = (forgotPhone.trim() || signInData.identifier.trim());
    if (!input) {
      setForgotError('Будь ласка, введіть email або номер телефону.');
      return;
    }
    setForgotLoading(true);
    setForgotError('');
    try {
      let emailToReset = input;
      if (!input.includes('@')) {
        const normalized = input.replace(/\s+/g, '').replace(/[^\d+]/g, '');
        const { data: profileData } = await supabase
  .from('profiles')
  .select('email')
  .eq('phone_login', normalized)
  .maybeSingle();

const profileEmail = (profileData as { email?: string } | null)?.email;

if (!profileEmail) {
  setForgotError('Акаунт з таким номером не знайдено.');
  setForgotLoading(false);
  return;
}

emailToReset = profileEmail;
      }
      const { error } = await supabase.auth.resetPasswordForEmail(emailToReset, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      setForgotPhone(input);
      setForgotSent(true);
    } catch {
      setForgotError('Не вдалося надіслати запит. Перевірте правильність даних.');
    } finally {
      setForgotLoading(false);
    }
  };

  const [signInData, setSignInData] = useState({ identifier: '', password: '' });
  const [signInError, setSignInError] = useState('');

  const [signUpData, setSignUpData] = useState({
    email: '',
    fullName: '',
    city: prefilledCity,
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);
  const [signUpError, setSignUpError] = useState('');

  const translateError = (msg: string): string => {
    if (msg === 'PHONE_EXISTS') {
      return 'Цей номер телефону вже зареєстрований. Спробуйте увійти.';
    }
    if (msg.includes('already registered') || msg.includes('User already registered')) {
      return 'Цей email вже зареєстрований. Спробуйте увійти.';
    }
    if (msg.includes('Email signups are disabled')) {
      return 'Реєстрація через email тимчасово вимкнена. Зверніться до адміністратора.';
    }
    if (msg.includes('Invalid login credentials')) {
      return 'Невірний номер телефону/email або пароль.';
    }
    if (msg.includes('Акаунт з таким номером не знайдено')) {
      return 'Акаунт з таким номером не знайдено. Перевірте номер або зареєструйтесь.';
    }
    if (msg.includes('security purposes') || msg.match(/only request this after \d+ seconds/)) {
      const seconds = msg.match(/after (\d+) seconds/);
      if (seconds) return `Забагато спроб. Зачекайте ${seconds[1]} секунд і спробуйте знову.`;
      return 'Забагато спроб. Зачекайте кілька секунд і спробуйте знову.';
    }
    if (msg.includes('rate limit') || msg.includes('too many')) {
      return 'Забагато спроб. Зачекайте трохи і спробуйте знову.';
    }
    return msg;
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignInError('');
    setLoading(true);
    try {
      await signIn(signInData.identifier, signInData.password);
      sessionStorage.removeItem('selectedCity');
      navigate(redirectTo);
    } catch (error: any) {
      setSignInError(translateError(error.message || 'Невідома помилка'));
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignUpError('');
    if (!signUpData.email.trim() || !signUpData.email.includes('@')) {
      setSignUpError('Будь ласка, введіть коректний email');
      return;
    }
    if (!signUpData.fullName.trim()) {
      setSignUpError("Будь ласка, введіть ім'я");
      return;
    }
    if (!signUpData.city) {
      setSignUpError('Будь ласка, оберіть місто');
      return;
    }
    if (!signUpData.phone.trim()) {
      setSignUpError('Будь ласка, введіть номер телефону');
      return;
    }
    if (signUpData.password.length < 6) {
      setSignUpError('Пароль повинен містити мінімум 6 символів');
      return;
    }
    if (signUpData.password !== signUpData.confirmPassword) {
      setSignUpError('Паролі не співпадають');
      return;
    }
    setLoading(true);
    try {
      await quickRegister(
        signUpData.email,
        signUpData.fullName,
        'customer',
        signUpData.city,
        signUpData.phone,
        signUpData.password,
      );
      sessionStorage.removeItem('selectedCity');
      navigate(redirectTo);
    } catch (error: any) {
      setSignUpError(translateError(error.message || 'Невідома помилка'));
      setLoading(false);
    }
  };

  const inputCls = "w-full px-4 py-3 bg-white/5 border border-sky-500/20 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-sky-500/50 focus:ring-1 focus:ring-sky-500/30 transition-all text-sm";
  const labelCls = "block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2";

  const EARLY_ACCESS_LIMIT = 10;

  return (
    <div
      className="min-h-screen relative flex items-center justify-center py-12"
      style={{backgroundImage: "url('https://images.pexels.com/photos/3862132/pexels-photo-3862132.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop')", backgroundSize: 'cover', backgroundPosition: 'center'}}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/70 to-black/80" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,rgba(14,165,233,0.10)_0%,transparent_60%)]" />

      <div className="relative w-full max-w-lg mx-auto px-4 sm:px-6">
        {prefilledCity && mode === 'signup' && (
          <div className="mb-5 flex items-center gap-2 bg-sky-500/10 border border-sky-500/20 rounded-xl px-4 py-2.5">
            <span className="text-sm text-sky-300">
              Місто: <span className="font-semibold text-white">{prefilledCity}</span>
            </span>
          </div>
        )}

        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-sky-500 to-cyan-400 rounded-2xl mb-5 shadow-[0_0_25px_rgba(56,189,248,0.4)]">
            {mode === 'forgot' ? <KeyRound className="w-7 h-7 text-white" /> : <Cpu className="w-7 h-7 text-white" />}
          </div>
          <h1 className="text-3xl font-bold text-white mb-1" style={{fontFamily: "'Space Grotesk', sans-serif"}}>
            {mode === 'signin' ? 'Вхід' : mode === 'signup' ? 'Реєстрація' : 'Відновлення паролю'}
          </h1>
          <p className="text-slate-500 text-sm">PrintHub UA — платформа 3D-друку</p>
        </div>

        {mode === 'forgot' ? (
          <div className="tech-card rounded-2xl overflow-hidden">
            {forgotSent ? (
              <div className="p-8 text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl mb-5">
                  <Mail className="w-8 h-8 text-emerald-400" />
                </div>
                <h2 className="text-xl font-bold text-white mb-3" style={{fontFamily: "'Space Grotesk', sans-serif"}}>
                  Запит надіслано
                </h2>
                <p className="text-slate-400 text-sm mb-2">
                  Якщо до цього номеру прив'язана email-адреса, ми надіслали посилання для скидання паролю.
                </p>
                <button
                  onClick={() => { setForgotSent(false); setForgotPhone(''); setMode('signin'); }}
                  className="w-full btn-tech-primary py-3 rounded-xl text-sm mt-6"
                >
                  Повернутися до входу
                </button>
              </div>
            ) : (
              <div className="p-7">
                <button
                  onClick={() => { setMode('signin'); setForgotError(''); }}
                  className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-sky-400 transition-colors mb-6"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Назад до входу
                </button>
                <p className="text-slate-400 text-sm mb-6 leading-relaxed">
                  Введіть email або номер телефону, які вказували при реєстрації. Ми надішлемо посилання для скидання паролю.
                </p>
                <form onSubmit={handleForgotPassword} className="space-y-5">
                  <div>
                    <label className={labelCls}>Email або номер телефону</label>
                    <input
                      type="text"
                      value={forgotPhone || signInData.identifier}
                      onChange={(e) => setForgotPhone(e.target.value)}
                      className={inputCls}
                      placeholder="email або +380..."
                      autoFocus
                    />
                    {forgotError && (
                      <p className="mt-2 text-xs text-red-400">{forgotError}</p>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="w-full btn-tech-primary py-4 rounded-xl text-base disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    <Phone className="w-4 h-4" />
                    {forgotLoading ? 'Надсилаємо...' : 'Відновити пароль'}
                  </button>
                </form>
              </div>
            )}
          </div>
        ) : (
          <div className="tech-card rounded-2xl overflow-hidden">
            <div className="flex border-b border-sky-500/15">
              {(['signin', 'signup'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`flex-1 py-4 text-sm font-semibold transition-all ${
                    mode === m
                      ? 'text-sky-300 border-b-2 border-sky-400 bg-sky-500/5'
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {m === 'signin' ? 'Вхід' : 'Реєстрація'}
                </button>
              ))}
            </div>

            <div className="p-7">
              

              {mode === 'signin' ? (
                <form onSubmit={handleSignIn} className="space-y-5">
                  <div>
                    <label className={labelCls}>Email або номер телефону</label>
                    <input
                      type="text"
                      value={signInData.identifier}
                      onChange={(e) => { setSignInData({ ...signInData, identifier: e.target.value }); setSignInError(''); }}
                      required
                      className={inputCls}
                      placeholder="email або +380..."
                      autoComplete="username"
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Пароль</label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={signInData.password}
                        onChange={(e) => { setSignInData({ ...signInData, password: e.target.value }); setSignInError(''); }}
                        required
                        className={inputCls + ' pr-10'}
                        placeholder="••••••••"
                        autoComplete="current-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-400 transition-colors"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  {signInError && (
                    <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
                      <p className="text-sm text-red-400">{signInError}</p>
                    </div>
                  )}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full btn-tech-primary py-4 rounded-xl text-base disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Завантаження...' : 'Увійти'}
                  </button>
                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => { setForgotPhone(signInData.identifier); setForgotError(''); setForgotSent(false); setMode('forgot'); }}
                      className="text-xs text-slate-500 hover:text-sky-400 transition-colors underline underline-offset-2"
                    >
                      Нагадати пароль
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleSignUp} className="space-y-5" autoComplete="off">

                  <div>
                    <label className={labelCls}>Email *</label>
                    <input
                      type="email"
                      value={signUpData.email}
                      onChange={(e) => { setSignUpData({ ...signUpData, email: e.target.value }); setSignUpError(''); }}
                      required
                      className={inputCls}
                      placeholder="ivan@example.com"
                      autoComplete="email"
                    />
                  </div>

                  <div>
                    <label className={labelCls}>Повне ім'я *</label>
                    <input
                      type="text"
                      value={signUpData.fullName}
                      onChange={(e) => { setSignUpData({ ...signUpData, fullName: e.target.value }); setSignUpError(''); }}
                      required
                      className={inputCls}
                      placeholder="Іван Петренко"
                      autoComplete="name"
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Місто *</label>
                    <select
                      value={signUpData.city}
                      onChange={(e) => setSignUpData({ ...signUpData, city: e.target.value })}
                      required
                      className={inputCls + ' cursor-pointer'}
                    >
                      <option value="" disabled style={{background: '#0a1020', color: '#64748b'}}>Оберіть місто</option>
                      {CITIES.map((c) => (
                        <option key={c} value={c} style={{background: '#0a1020', color: '#e2e8f0'}}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Номер телефону * (буде логіном)</label>
                    <input
                      type="tel"
                      value={signUpData.phone}
                      onChange={(e) => { setSignUpData({ ...signUpData, phone: e.target.value }); setSignUpError(''); }}
                      required
                      className={inputCls}
                      placeholder="+380 XX XXX XX XX"
                      autoComplete="tel"
                    />
                    <p className="mt-1.5 text-xs text-slate-600">Цей номер буде використовуватись для входу</p>
                  </div>

                  <div>
                    <label className={labelCls}>Пароль *</label>
                    <div className="relative">
                      <input
                        type={showSignUpPassword ? 'text' : 'password'}
                        value={signUpData.password}
                        onChange={(e) => { setSignUpData({ ...signUpData, password: e.target.value }); setSignUpError(''); }}
                        required
                        className={inputCls + ' pr-10'}
                        placeholder="Мінімум 6 символів"
                        autoComplete="new-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowSignUpPassword((v) => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-400 transition-colors"
                      >
                        {showSignUpPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className={labelCls}>Підтвердити пароль *</label>
                    <input
                      type={showSignUpPassword ? 'text' : 'password'}
                      value={signUpData.confirmPassword}
                      onChange={(e) => { setSignUpData({ ...signUpData, confirmPassword: e.target.value }); setSignUpError(''); }}
                      required
                      className={inputCls}
                      placeholder="Повторіть пароль"
                      autoComplete="new-password"
                    />
                  </div>

                  {signUpError && (
                    <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 space-y-2">
                      <p className="text-sm text-red-400">{signUpError}</p>
                      {signUpError.includes('вже зареєстрований') && (
                        <button
                          type="button"
                          onClick={() => { setSignUpError(''); setSignInData({ identifier: signUpData.phone, password: '' }); setMode('signin'); }}
                          className="text-xs text-sky-400 hover:text-sky-300 underline underline-offset-2 transition-colors"
                        >
                          Перейти до входу
                        </button>
                      )}
                    </div>
                  )}

{(() => {
                    const count = earlyAccessCount ?? 0;
                    const remaining = Math.max(0, EARLY_ACCESS_LIMIT - count);
                    const isFull = remaining <= 0;
                    return (
                      <div className={`border rounded-xl p-3 ${isFull ? 'bg-slate-700/20 border-slate-600/30' : 'bg-amber-500/8 border-amber-500/20'}`}>
                        <p className={`text-xs leading-relaxed ${isFull ? 'text-slate-400' : 'text-amber-400/90'}`}>
                          {isFull
                            ? 'Набір до програми "Ранній учасник" завершено. Всі 10 місць зайнято.'
                            : `Програма "Ранній учасник" — залишилось ${remaining} ${remaining === 1 ? 'місце' : remaining < 5 ? 'місця' : 'місць'} з ${EARLY_ACCESS_LIMIT}. Перші виконавці отримають 0% комісії на перші 5 замовлень.`
                          }
                        </p>
                      </div>
                    );
                  })()}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full btn-tech-primary py-4 rounded-xl text-base disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Реєстрація...' : 'Зареєструватися'}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
