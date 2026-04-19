import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect, useCallback } from 'react';
import { Cpu, User, LogOut, Crown, Menu, X, MessageCircle, ShoppingBag, Wrench, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';

const EARLY_ACCESS_LIMIT = 10;

function getActiveRole(profile: NonNullable<ReturnType<typeof useAuth>['profile']>) {
  if (profile.user_type === 'both') return profile.active_role ?? 'customer';
  return profile.user_type === 'executor' ? 'executor' : 'customer';
}

const ROLE_SWITCH_ALLOWED_EMAIL = '3dprinthubplatform@gmail.com';

function RolePill({ profile, onSwitch, compact = false }: {
  profile: NonNullable<ReturnType<typeof useAuth>['profile']>;
  onSwitch: (r: 'customer' | 'executor') => void;
  compact?: boolean;
}) {
  const [switching, setSwitching] = useState(false);
  const activeRole = getActiveRole(profile);
  const canSwitch = profile.user_type === 'both' || profile.user_type === 'customer' || profile.user_type === 'executor';

  if (!canSwitch) return null;
  if (profile.email !== ROLE_SWITCH_ALLOWED_EMAIL) return null;

  const isCustomer = activeRole === 'customer';

  const handleToggle = async () => {
    if (switching) return;
    setSwitching(true);
    try {
      await onSwitch(isCustomer ? 'executor' : 'customer');
    } finally {
      setSwitching(false);
    }
  };

  if (compact) {
    return (
      <button
        onClick={handleToggle}
        disabled={switching}
        title={`Перемкнутися на ${isCustomer ? 'Виконавця' : 'Замовника'}`}
        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold transition-all disabled:opacity-50 ${
          isCustomer
            ? 'bg-sky-500/10 border-sky-500/25 text-sky-400 hover:bg-sky-500/20'
            : 'bg-teal-500/10 border-teal-500/25 text-teal-400 hover:bg-teal-500/20'
        }`}
      >
        {switching ? (
          <RefreshCw className="w-3 h-3 animate-spin" />
        ) : isCustomer ? (
          <ShoppingBag className="w-3 h-3" />
        ) : (
          <Wrench className="w-3 h-3" />
        )}
        <span className="hidden lg:inline">{isCustomer ? 'Замовник' : 'Виконавець'}</span>
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => !isCustomer && !switching && handleToggle()}
        disabled={isCustomer || switching}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all disabled:cursor-default ${
          isCustomer
            ? 'bg-sky-500/15 border-sky-500/40 text-sky-300'
            : 'bg-white/3 border-white/8 text-slate-500 hover:border-sky-500/25 hover:text-slate-300 hover:bg-sky-500/5'
        }`}
      >
        <ShoppingBag className="w-3.5 h-3.5" />
        Замовник
      </button>
      <button
        onClick={() => isCustomer && !switching && handleToggle()}
        disabled={!isCustomer || switching}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all disabled:cursor-default ${
          !isCustomer
            ? 'bg-teal-500/15 border-teal-500/40 text-teal-300'
            : 'bg-white/3 border-white/8 text-slate-500 hover:border-teal-500/25 hover:text-slate-300 hover:bg-teal-500/5'
        }`}
      >
        {switching ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Wrench className="w-3.5 h-3.5" />}
        Виконавець
      </button>
    </div>
  );
}

export default function Header() {
  const { user, profile, signOut, unreadCount, switchRole } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [earlyAccessCount, setEarlyAccessCount] = useState<number | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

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
    const channel = supabase
      .channel('header_early_access')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, loadCount)
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (location.hash === '#early-member') {
      const tryScroll = () => {
        const el = document.getElementById('early-member');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      };
      setTimeout(tryScroll, 120);
    }
  }, [location]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const handleBannerClick = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    if (location.pathname === '/') {
      const el = document.getElementById('early-member');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      navigate('/#early-member');
    }
  }, [location.pathname, navigate]);

  const handleSignOut = async () => {
    try { await signOut(); } catch (e) { console.error(e); }
  };

  const remaining = earlyAccessCount === null
    ? null
    : Math.max(0, EARLY_ACCESS_LIMIT - earlyAccessCount);
  const badgeTextFull = remaining === null
    ? 'Ранній учасник'
    : remaining <= 0
      ? 'Ранній учасник — набір завершено'
      : `Ранній учасник — ${remaining} ${remaining === 1 ? 'місце' : remaining < 5 ? 'місця' : 'місць'}`;
  const badgeTextShort = remaining === null
    ? 'Ранній учасник'
    : remaining <= 0
      ? 'Набір завершено'
      : `${remaining} ${remaining === 1 ? 'місце' : remaining < 5 ? 'місця' : 'місць'} залишилось`;

  const activeRole = profile ? getActiveRole(profile) : null;

  const dashboardLinks = profile ? [
    ...(activeRole === 'customer' || profile.user_type === 'customer'
      ? [{ to: '/customer-dashboard', label: 'Мої замовлення' }]
      : []),
    ...(activeRole === 'executor' || profile.user_type === 'executor'
      ? [{ to: '/executor-dashboard', label: 'Кабінет виконавця' }]
      : []),
  ] : [];

  const navLinks = [
    { to: '/orders', label: 'Замовлення' },
    { to: '/executors', label: 'Виконавці' },
    { to: '/cities', label: 'Міста' },
    { to: '/news', label: 'Новини' },
    { to: '/design', label: 'Дизайн' },
    { to: '/resources', label: 'Корисне' },
    ...dashboardLinks,
  ];

  return (
    <div className="sticky top-0 z-50">
      <div className="bg-gradient-to-r from-emerald-600/95 to-teal-600/95 backdrop-blur-sm text-white py-2 px-4 border-b border-emerald-400/20 overflow-hidden">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 sm:gap-6 min-h-[28px]">
          <span className="hidden sm:block text-xs sm:text-sm font-semibold tracking-wide whitespace-nowrap">
            Сервіс безкоштовний на етапі запуску
          </span>
          <span className="hidden lg:flex items-center gap-1 text-xs opacity-90 whitespace-nowrap"><span className="font-bold">✓</span> без комісій</span>
          <span className="hidden lg:flex items-center gap-1 text-xs opacity-90 whitespace-nowrap"><span className="font-bold">✓</span> тестовий період</span>
          <button
            onClick={handleBannerClick}
            className="inline-flex items-center gap-1 bg-amber-400 hover:bg-amber-300 text-amber-900 font-bold px-2.5 py-0.5 rounded-full transition-colors text-xs whitespace-nowrap flex-shrink-0"
          >
            <Crown className="w-3 h-3 flex-shrink-0" />
            <span className="hidden sm:inline">{badgeTextFull}</span>
            <span className="sm:hidden">{badgeTextShort}</span>
          </button>
          <span className="sm:hidden text-xs font-semibold tracking-wide whitespace-nowrap opacity-90">
            Безкоштовно
          </span>
        </div>
      </div>

      <header className={`transition-all duration-300 ${
        scrolled
          ? 'bg-[#070b14]/98 backdrop-blur-xl border-b border-sky-500/20 shadow-[0_4px_30px_rgba(0,0,0,0.6)]'
          : 'bg-[#070b14]/90 backdrop-blur-xl border-b border-white/5'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center space-x-2.5 group">
              <div className="relative">
                <div className="w-9 h-9 bg-gradient-to-br from-sky-500 to-cyan-400 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(56,189,248,0.4)] group-hover:shadow-[0_0_25px_rgba(56,189,248,0.7)] transition-all duration-300">
                  <Cpu className="w-5 h-5 text-white" />
                </div>
              </div>
              <span className="text-lg font-bold text-white group-hover:text-sky-300 transition-colors" style={{fontFamily: "'Space Grotesk', sans-serif"}}>
                Print<span className="text-gradient-cyan">Hub</span> UA
              </span>
            </Link>

            <nav className="hidden md:flex items-center space-x-1">
              {navLinks.map(({ to, label }) => (
                <Link
                  key={to}
                  to={to}
                  className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-sky-300 hover:bg-sky-500/10 rounded-lg transition-all duration-200"
                >
                  {label}
                </Link>
              ))}
            </nav>

            <div className="flex items-center space-x-2">
              {user && profile ? (
                <div className="hidden md:flex items-center space-x-2">
                  {(profile.user_type === 'both' || profile.user_type === 'customer' || profile.user_type === 'executor') && (
                    <RolePill profile={profile} onSwitch={switchRole} compact />
                  )}
                  <ProfileButton profile={profile} unreadCount={unreadCount} />
                  <button
                    onClick={handleSignOut}
                    className="flex items-center space-x-1.5 text-slate-400 hover:text-red-400 px-3 py-1.5 rounded-lg hover:bg-red-500/10 transition-all duration-200"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="text-sm">Вийти</span>
                  </button>
                </div>
              ) : (
                <Link
                  to="/auth"
                  className="hidden md:flex btn-tech-primary px-5 py-2 rounded-lg text-sm items-center"
                >
                  Увійти
                </Link>
              )}
              <button
                className="md:hidden p-2 text-slate-400 hover:text-sky-300 rounded-lg hover:bg-sky-500/10 transition-all"
                onClick={() => setMobileOpen(!mobileOpen)}
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-sky-500/15 bg-[#0a1020]/98 backdrop-blur-xl">
            <div className="px-4 py-3 space-y-1">
              {user && profile && (
                <div className="pb-3 mb-2 border-b border-sky-500/10">
                  <div className="flex items-center gap-3 px-1 mb-3">
                    <div className="relative flex-shrink-0">
                      {profile.avatar_url ? (
                        <img src={profile.avatar_url} alt={profile.full_name} className="w-9 h-9 rounded-xl object-cover" />
                      ) : (
                        <div className="w-9 h-9 bg-gradient-to-br from-sky-500 to-cyan-400 rounded-xl flex items-center justify-center text-white text-sm font-bold">
                          {profile.full_name.charAt(0).toUpperCase()}
                        </div>
                      )}
                      {unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 w-4 h-4 bg-sky-500 rounded-full flex items-center justify-center text-white text-[9px] font-bold">
                          {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-white truncate">{profile.full_name}</div>
                      <div className="text-xs text-slate-500 truncate">{profile.email}</div>
                    </div>
                  </div>

                  {(profile.user_type === 'both' || profile.user_type === 'customer' || profile.user_type === 'executor') && (
                    <div className="px-1">
                      <div className="text-xs text-slate-600 uppercase tracking-wider font-semibold mb-2">Активна роль</div>
                      <RolePill profile={profile} onSwitch={switchRole} />
                    </div>
                  )}
                </div>
              )}

              {navLinks.map(({ to, label }) => (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setMobileOpen(false)}
                  className="block px-4 py-2.5 text-sm font-medium text-slate-300 hover:text-sky-300 hover:bg-sky-500/10 rounded-lg transition-all"
                >
                  {label}
                </Link>
              ))}

              {user && (
                <Link
                  to="/messages"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between px-4 py-2.5 text-sm font-medium text-slate-300 hover:text-sky-300 hover:bg-sky-500/10 rounded-lg transition-all"
                >
                  <span className="flex items-center gap-2">
                    <MessageCircle className={`w-4 h-4 ${unreadCount > 0 ? 'text-sky-400' : ''}`} />
                    Повідомлення
                  </span>
                  {unreadCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-sky-500/20 border border-sky-500/30 text-sky-400 text-xs font-bold">
                      {unreadCount}
                    </span>
                  )}
                </Link>
              )}

              {user && profile && (
                <Link
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-300 hover:text-sky-300 hover:bg-sky-500/10 rounded-lg transition-all"
                >
                  <User className="w-4 h-4" />
                  Особистий кабінет
                </Link>
              )}

              <div className="pt-2 border-t border-sky-500/10">
                {user && profile ? (
                  <button
                    onClick={() => { handleSignOut(); setMobileOpen(false); }}
                    className="w-full text-left flex items-center gap-2 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                  >
                    <LogOut className="w-4 h-4" />
                    Вийти
                  </button>
                ) : (
                  <Link
                    to="/auth"
                    onClick={() => setMobileOpen(false)}
                    className="block btn-tech-primary px-4 py-2.5 rounded-lg text-sm text-center"
                  >
                    Увійти
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </header>
    </div>
  );
}

function ProfileButton({ profile, unreadCount }: { profile: NonNullable<ReturnType<typeof useAuth>['profile']>; unreadCount: number }) {
  const navigate = useNavigate();
  const avatarUrl = profile.avatar_url;
  const initials = profile.full_name.charAt(0).toUpperCase();

  return (
    <button
      onClick={() => navigate('/profile')}
      className="relative flex items-center space-x-2 px-3 py-1.5 bg-white/5 hover:bg-sky-500/10 rounded-lg border border-sky-500/20 hover:border-sky-500/40 transition-all duration-200 group"
      title="Особистий кабінет"
    >
      <div className="relative">
        {avatarUrl ? (
          <img src={avatarUrl} alt={profile.full_name} className="w-6 h-6 rounded-full object-cover" />
        ) : (
          <div className="w-6 h-6 bg-gradient-to-br from-sky-500 to-cyan-400 rounded-full flex items-center justify-center text-white text-xs font-bold">
            {initials}
          </div>
        )}
        {unreadCount > 0 && (
          <>
            <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-sky-500 rounded-full flex items-center justify-center text-white text-[9px] font-bold z-10 leading-none">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
            <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-sky-400/60 animate-ping" />
          </>
        )}
      </div>
      <span className="text-sm text-slate-300 group-hover:text-sky-300 transition-colors max-w-[120px] truncate">{profile.full_name}</span>
      <User className="w-3.5 h-3.5 text-slate-500 group-hover:text-sky-400 transition-colors" />
    </button>
  );
}
