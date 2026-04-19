import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import {
  FileText, MessageSquare, CheckCircle, Star, MapPin,
  Cpu, Layers, Zap, Users, Package, Award,
  CircleUser as UserCircle, DollarSign, TrendingUp, Wallet,
  Sparkles, AlertCircle, Shield, Rocket, BadgePercent, Crown
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Order } from '../types/database';
import { useAuth } from '../context/AuthContext';
import CitySelectModal from '../components/CitySelectModal';

interface TopExecutor {
  id: string;
  name: string;
  city: string;
  rating: number;
  completedOrders: number;
  description: string;
  materials: string[];
  supported_materials?: string[] | null;
  printer_models?: string[] | null;
  printer_count?: number | null;
  max_print_size?: string | null;
  avatar_url?: string | null;
}

const isNew = (createdAt: string) => {
  const created = new Date(createdAt);
  const now = new Date();
  return (now.getTime() - created.getTime()) / (1000 * 60 * 60) <= 24;
};

const isUrgent = (deadline: string) => {
  const d = new Date(deadline);
  const now = new Date();
  const days = (d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
  return days <= 3 && days >= 0;
};


const EARLY_ACCESS_LIMIT = 10;

const executorAccents = [
  'from-sky-500 to-cyan-400',
  'from-teal-500 to-emerald-400',
  'from-orange-500 to-amber-400',
  'from-cyan-500 to-sky-400',
  'from-rose-500 to-pink-400',
  'from-violet-500 to-purple-400',
];

export default function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [showCityModal, setShowCityModal] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [dbExecutors, setDbExecutors] = useState<TopExecutor[]>([]);
  const [stats, setStats] = useState({ activeOrders: 0, executors: 0 });

  const handleCreateOrder = (e: React.MouseEvent) => {
    e.preventDefault();
    if (user) {
      navigate('/create-order');
    } else {
      navigate('/auth?type=customer&redirect=/create-order');
    }
  };

  const handleBecomeExecutor = (e: React.MouseEvent) => {
    e.preventDefault();
    if (user) {
      navigate('/executor-dashboard');
    } else {
      navigate('/auth?type=executor');
    }
  };
  const [earlyAccessCount, setEarlyAccessCount] = useState<number | null>(null);

  useEffect(() => {
    loadData();
    loadEarlyAccessCount();
    const channel = supabase
      .channel('early_access_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => {
        loadEarlyAccessCount();
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const loadData = async () => {
    try {
      const [ordersRes, executorsRes, openCountRes, executorCountRes] = await Promise.all([
        supabase
          .from('orders')
          .select('*')
          .eq('status', 'open')
          .order('created_at', { ascending: false })
          .limit(3),
        supabase
          .from('profiles')
          .select('id, full_name, city, rating, completed_orders_count, bio, materials, supported_materials, printer_models, printer_count, max_print_size, avatar_url')
          .in('user_type', ['executor', 'both'])
          .order('rating', { ascending: false })
          .limit(3),
        supabase
          .from('orders')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'open'),
        supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .in('user_type', ['executor', 'both']),
      ]);
      if (ordersRes.data) setOrders(ordersRes.data);
      if (executorsRes.data) {
        const mapped: TopExecutor[] = executorsRes.data.map((e: any) => ({
          id: e.id,
          name: e.full_name,
          city: e.city || 'Україна',
          rating: e.rating ?? 5.0,
          completedOrders: e.completed_orders_count ?? 0,
          description: e.bio || 'Виконавець 3D-друку. Якість та надійність гарантовані.',
          materials: e.materials || [],
          supported_materials: e.supported_materials,
          printer_models: e.printer_models,
          printer_count: e.printer_count,
          max_print_size: e.max_print_size,
          avatar_url: e.avatar_url,
        }));
        setDbExecutors(mapped);
      }
      setStats({
        activeOrders: openCountRes.count ?? 0,
        executors: executorCountRes.count ?? 0,
      });
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadEarlyAccessCount = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id')
        .in('user_type', ['executor', 'both'])
        .eq('early_access', true);
      if (!error && data !== null) {
        setEarlyAccessCount(data.length);
      }
    } catch (error) {
      console.error('Error loading early access count:', error);
    }
  };

  return (
    <div className="min-h-screen bg-[#070b14]">
      {showCityModal && (
        <CitySelectModal
          onClose={() => setShowCityModal(false)}
          redirectTo="/create-order"
        />
      )}

      {/* ───── HERO ───── */}
      <section
        className="relative min-h-screen flex items-center overflow-hidden"
        style={{backgroundImage: "url('/завантаження.png')", backgroundSize: 'cover', backgroundPosition: 'center'}}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-[#070b14]" />
        <div
          className="absolute inset-0 grid-lines opacity-20"
          style={{backgroundSize: '48px 48px'}}
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_20%,rgba(14,165,233,0.10)_0%,transparent_60%)]" />

        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-sky-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 bg-sky-500/10 border border-sky-500/25 text-sky-300 px-4 py-2 rounded-full text-sm font-medium mb-8 backdrop-blur-sm">
              <div className="w-1.5 h-1.5 bg-sky-400 rounded-full animate-pulse" />
              Перша платформа 3D-друку в Україні
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white mb-6 leading-[1.08] tracking-tight" style={{fontFamily: "'Space Grotesk', sans-serif"}}>
              <span className="text-gradient-white">3D-друк</span>
              <br />
              <span className="text-gradient-cyan">на замовлення</span>
              <br />
              <span className="text-white opacity-90">в Україні</span>
            </h1>

            <p className="text-lg sm:text-xl text-slate-300 mb-10 max-w-2xl mx-auto leading-relaxed">
              Замов 3D-друк онлайн. Знайди перевіреного виконавця для друку на 3D-принтері у своєму місті за найкращою ціною.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-stretch sm:items-center mb-4 w-full px-4 sm:px-0 max-w-xl mx-auto">
              <button
                onClick={handleCreateOrder}
                className="btn-tech-accent px-8 py-5 rounded-xl text-lg flex items-center justify-center gap-3 active-press flex-1"
              >
                <Zap className="w-6 h-6 flex-shrink-0" />
                Створити замовлення
              </button>
              <button
                onClick={handleBecomeExecutor}
                className="btn-tech-primary px-8 py-5 rounded-xl text-lg flex items-center justify-center gap-3 active-press flex-1 min-w-0"
              >
                <Cpu className="w-6 h-6 flex-shrink-0" />
                Заробляти на друці
              </button>
            </div>
            <p className="text-slate-500 text-sm mb-16">Без комісії для замовників</p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto">
              {[
                { val: '2 хв', label: 'Створення замовлення' },
                { val: 'До 24 год', label: 'Отримання пропозицій' },
                { val: '100%', label: 'Безпечні угоди' },
              ].map(({ val, label }, i) => (
                <div
                  key={i}
                  className="tech-card rounded-xl p-5 animate-fade-in-up text-center"
                  style={{ animationDelay: `${i * 0.15}s` }}
                >
                  <div className="text-3xl font-bold text-sky-300 mb-1" style={{fontFamily: "'Space Grotesk', sans-serif"}}>{val}</div>
                  <div className="text-slate-400 text-sm">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ───── EARLY ACCESS ───── */}
      <section id="early-member" className="py-16 bg-[#070b14] border-b border-sky-500/10 relative overflow-hidden scroll-mt-28">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_50%,rgba(245,158,11,0.06)_0%,transparent_60%)]" />
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/25 text-amber-400 px-4 py-2 rounded-full text-sm font-medium mb-5">
              <Rocket className="w-4 h-4" />
              Набір перших виконавців
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3" style={{fontFamily: "'Space Grotesk', sans-serif"}}>
              Програма <span className="text-gradient-cyan">"Ранній учасник"</span>
            </h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              Ми запускаємо платформу PrintHub і шукаємо перших виконавців. Зараз триває тестовий етап.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
            {[
              { icon: Crown, iconBg: 'bg-amber-500/10', iconColor: 'text-amber-400', title: 'Статус "Ранній учасник"', desc: 'Спеціальний бейдж у профілі, який виділяє тебе серед інших виконавців на платформі' },
              { icon: BadgePercent, iconBg: 'bg-emerald-500/10', iconColor: 'text-emerald-400', title: '0% комісії', desc: 'Нульова комісія на перші 5 замовлень після офіційного запуску платформи' },
              { icon: Zap, iconBg: 'bg-sky-500/10', iconColor: 'text-sky-400', title: 'Пріоритет у замовленнях', desc: 'Ранні учасники першими бачать нові заявки та отримують пріоритет у видачі' },
            ].map(({ icon: Icon, iconBg, iconColor, title, desc }, i) => (
              <div key={i} className="tech-card rounded-2xl p-6">
                <div className={`inline-flex items-center justify-center w-12 h-12 ${iconBg} rounded-xl mb-4`}>
                  <Icon className={`w-6 h-6 ${iconColor}`} />
                </div>
                <h3 className="text-base font-bold text-white mb-2">{title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>

          {(() => {
            const count = earlyAccessCount ?? 0;
            const remaining = Math.max(0, EARLY_ACCESS_LIMIT - count);
            const isFull = remaining <= 0;
            const fillPct = Math.min(100, Math.round((count / EARLY_ACCESS_LIMIT) * 100));

            return (
              <div className={`tech-card rounded-2xl p-8 ${isFull ? '' : 'border-amber-500/25'}`}>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                  <div className="flex-1 w-full">
                    <div className="flex items-center gap-3 mb-4">
                      {isFull ? (
                        <span className="bg-slate-700/50 text-slate-400 text-sm font-bold px-3 py-1 rounded-full border border-slate-600/50">Набір завершено</span>
                      ) : (
                        <>
                          <span className="bg-red-500/15 text-red-400 border border-red-500/25 text-sm font-bold px-3 py-1 rounded-full">Обмежено</span>
                          <span className="text-slate-300 font-semibold text-sm">Тільки для перших {EARLY_ACCESS_LIMIT} виконавців</span>
                        </>
                      )}
                    </div>
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-1 text-sm">
                      <span className="text-slate-400">
                        Зайнято <span className="font-bold text-white">{earlyAccessCount === null ? '...' : count}</span> з {EARLY_ACCESS_LIMIT} місць
                      </span>
                      {!isFull && (
                        <span className="font-bold text-amber-400 whitespace-nowrap">
                          Залишилось: {remaining} {remaining === 1 ? 'місце' : remaining < 5 ? 'місця' : 'місць'}
                        </span>
                      )}
                    </div>
                    <div className="w-full bg-white/5 rounded-full h-2.5 overflow-hidden mb-2">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${isFull ? 'bg-slate-600' : 'bg-gradient-to-r from-amber-400 to-orange-500'}`}
                        style={{ width: `${earlyAccessCount === null ? 0 : fillPct}%` }}
                      />
                    </div>
                    <div className="flex gap-1 mt-3">
                      {[...Array(EARLY_ACCESS_LIMIT)].map((_, i) => (
                        <div
                          key={i}
                          className={`flex-1 h-1.5 rounded-full transition-all duration-300 ${i < count ? (isFull ? 'bg-slate-600' : 'bg-amber-400') : 'bg-white/10'}`}
                        />
                      ))}
                    </div>
                  </div>
                  {!isFull && (
                    <button
                      onClick={handleBecomeExecutor}
                      className="w-full sm:w-auto flex-shrink-0 btn-tech-accent px-7 py-4 rounded-xl text-base flex items-center justify-center gap-2"
                    >
                      <Rocket className="w-5 h-5" />
                      Стати виконавцем
                    </button>
                  )}
                  {isFull && (
                    <div className="w-full sm:w-auto flex-shrink-0 bg-white/5 text-slate-500 px-7 py-4 rounded-xl font-bold text-base flex items-center justify-center gap-2 border border-white/10">
                      <Crown className="w-5 h-5" />
                      Набір завершено
                    </div>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      </section>

      {/* ───── LIVE STATS ───── */}
      <section className="py-8 bg-[#050911] border-b border-sky-500/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-row items-center justify-center gap-6 sm:gap-8 text-center sm:text-left">
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="w-3 h-3 bg-emerald-400 rounded-full animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.6)] flex-shrink-0" />
                <div>
                  <div className="text-xl sm:text-2xl font-bold text-white" style={{fontFamily: "'Space Grotesk', sans-serif"}}>{stats.activeOrders}</div>
                  <div className="text-xs sm:text-sm text-slate-500">активних замовлень</div>
                </div>
              </div>
              <div className="w-px h-10 bg-sky-500/20" />
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="w-3 h-3 bg-sky-400 rounded-full animate-pulse shadow-[0_0_8px_rgba(56,189,248,0.6)] flex-shrink-0" />
                <div>
                  <div className="text-xl sm:text-2xl font-bold text-white" style={{fontFamily: "'Space Grotesk', sans-serif"}}>{stats.executors}</div>
                  <div className="text-xs sm:text-sm text-slate-500">виконавців</div>
                </div>
              </div>
            </div>
        </div>
      </section>

      {/* ───── STATS COUNTERS ───── */}
      <section className="py-16 bg-[#070b14] border-b border-sky-500/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            {[
              { icon: Package, val: '100+', label: 'Виконаних замовлень', color: 'text-sky-400', bg: 'bg-sky-500/10' },
              { icon: Users, val: '20+', label: 'Виконавців', color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
              { icon: Award, val: '4.8/5', label: 'Середній рейтинг', color: 'text-amber-400', bg: 'bg-amber-500/10' },
            ].map(({ icon: Icon, val, label, color, bg }, i) => (
              <div key={i} className="tech-card rounded-2xl p-8 flex flex-col items-center">
                <div className={`${bg} rounded-2xl p-4 mb-4`}>
                  <Icon className={`w-8 h-8 ${color}`} />
                </div>
                <div className={`text-4xl font-bold mb-2 ${color}`} style={{fontFamily: "'Space Grotesk', sans-serif"}}>{val}</div>
                <div className="text-slate-400 font-medium">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───── SAFE DEAL ───── */}
      <section className="py-16 bg-[#050911] border-b border-sky-500/10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-emerald-500/10 rounded-2xl mb-4 border border-emerald-500/20">
              <Shield className="w-7 h-7 text-emerald-400" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-3" style={{fontFamily: "'Space Grotesk', sans-serif"}}>
              Безпечна угода
            </h2>
            <p className="text-slate-400 text-lg">Ваші кошти під захистом до завершення роботи</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: Wallet, title: 'Оплата тільки після виконання', desc: 'Гроші надходять виконавцю лише після того, як ви підтвердите якість роботи', color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
              { icon: Star, title: 'Рейтинг виконавців', desc: 'Всі виконавці мають публічний рейтинг та відгуки від реальних клієнтів', color: 'text-amber-400', bg: 'bg-amber-500/10' },
              { icon: MessageSquare, title: 'Підтримка платформи', desc: 'Наша команда завжди готова допомогти вирішити будь-які питання та суперечки', color: 'text-sky-400', bg: 'bg-sky-500/10' },
            ].map(({ icon: Icon, title, desc, color, bg }, i) => (
              <div key={i} className="tech-card rounded-2xl p-6 hover-lift">
                <div className={`inline-flex items-center justify-center w-12 h-12 ${bg} rounded-xl mb-4`}>
                  <Icon className={`w-6 h-6 ${color}`} />
                </div>
                <h3 className="text-lg font-bold text-white mb-3">{title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───── HOW IT WORKS ───── */}
      <section className="py-20 bg-[#070b14] border-b border-sky-500/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-center text-white mb-3" style={{fontFamily: "'Space Grotesk', sans-serif"}}>
            Як це <span className="text-gradient-cyan">працює</span>
          </h2>
          <p className="text-center text-slate-400 mb-16 text-lg">Три кроки до готової деталі</p>

          <div className="relative">
            <div className="hidden md:block absolute top-12 left-[20%] right-[20%] h-px bg-gradient-to-r from-transparent via-sky-500/40 to-transparent" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
              {[
                { icon: FileText, num: 1, title: 'Створи замовлення', desc: 'Опиши що потрібно, завантаж 3D-модель або фото. Вкажи матеріал, колір і бюджет' },
                { icon: MessageSquare, num: 2, title: 'Отримай пропозиції', desc: 'Виконавці надсилають свої пропозиції з ціною, термінами і прикладами робіт' },
                { icon: CheckCircle, num: 3, title: 'Обери виконавця', desc: 'Порівняй ціни, рейтинги і відгуки. Обери найкращу пропозицію для свого проєкту' },
              ].map(({ icon: Icon, num, title, desc }) => (
                <div key={num} className="flex flex-col items-center text-center">
                  <div className="relative mb-6">
                    <div className="w-20 h-20 bg-sky-500/10 border border-sky-500/30 rounded-2xl flex items-center justify-center shadow-[0_0_20px_rgba(56,189,248,0.1)] hover:shadow-[0_0_30px_rgba(56,189,248,0.2)] transition-all duration-300">
                      <Icon className="w-9 h-9 text-sky-400" />
                    </div>
                    <div className="absolute -top-2 -right-2 w-8 h-8 bg-sky-500 rounded-full flex items-center justify-center font-bold text-white text-sm shadow-[0_0_12px_rgba(56,189,248,0.5)]">
                      {num}
                    </div>
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-white" style={{fontFamily: "'Space Grotesk', sans-serif"}}>{title}</h3>
                  <p className="text-slate-400 leading-relaxed text-sm">{desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-16 text-center px-4">
            <button
              onClick={handleCreateOrder}
              className="btn-tech-accent inline-flex items-center justify-center gap-3 px-10 py-5 rounded-xl text-lg active-press"
            >
              <Zap className="w-6 h-6 flex-shrink-0" />
              Створити замовлення безкоштовно
            </button>
          </div>
        </div>
      </section>

      {/* ───── ORDERS ───── */}
      <section className="py-16 bg-[#050911] border-b border-sky-500/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold text-white" style={{fontFamily: "'Space Grotesk', sans-serif"}}>Останні замовлення</h2>
            <Link to="/orders" className="text-sky-400 hover:text-sky-300 font-semibold transition-colors text-sm flex items-center gap-1">
              Дивитись всі <span>→</span>
            </Link>
          </div>
          {loading ? (
            <div className="text-center py-12 text-slate-500">Завантаження...</div>
          ) : orders.length === 0 ? (
            <div className="text-center py-12 text-slate-500">Поки що немає замовлень</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {orders.map((order) => (
                <Link
                  key={order.id}
                  to={`/orders/${order.id}`}
                  className="tech-card rounded-2xl p-6 hover-lift active-press group"
                >
                  <div className="flex flex-wrap gap-2 mb-3">
                    {isNew(order.created_at) && (
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/20 flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        Нове
                      </span>
                    )}
                    {isUrgent(order.deadline) && (
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-red-500/15 text-red-400 border border-red-500/20 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        Терміново
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-semibold mb-2 text-white group-hover:text-sky-300 transition-colors">{order.title}</h3>
                  <p className="text-slate-400 mb-4 line-clamp-2 text-sm leading-relaxed">{order.description}</p>
                  <div className="flex items-center justify-between text-sm text-slate-500 mb-2">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-slate-600" />
                      {order.city}
                    </span>
                    <span className="font-bold text-sky-400 text-base">{order.budget} грн</span>
                  </div>
                  <div className="text-xs text-slate-600 mt-1">Матеріал: {order.material}</div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>


      {/* ───── TOP EXECUTORS ───── */}
      <section className="py-20 bg-[#050911] border-b border-sky-500/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-white mb-3" style={{fontFamily: "'Space Grotesk', sans-serif"}}>
              Топ-<span className="text-gradient-cyan">виконавці</span>
            </h2>
            <p className="text-slate-400 text-lg">Перевірені майстри з високим рейтингом та відмінними відгуками</p>
          </div>

          {dbExecutors.length === 0 && (
            <div className="text-center py-12 text-slate-500">
              Виконавці ще не зареєстровані. <button onClick={handleBecomeExecutor} className="text-sky-400 hover:text-sky-300 underline">Стань першим!</button>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {dbExecutors.map((executor, index) => {
              const accent = executorAccents[index % executorAccents.length];
              const displayMaterials = executor.supported_materials?.length
                ? executor.supported_materials
                : executor.materials;
              return (
                <div
                  key={executor.id}
                  className="tech-card rounded-2xl overflow-hidden group flex flex-col"
                >
                  <div className={`h-1 bg-gradient-to-r ${accent}`} />
                  <div className="p-6 flex flex-col flex-1">
                    <div className="flex items-start mb-4">
                      {executor.avatar_url ? (
                        <img
                          src={executor.avatar_url}
                          alt={executor.name}
                          className={`w-14 h-14 rounded-xl object-cover flex-shrink-0 shadow-[0_0_15px_rgba(0,0,0,0.3)] border-2 border-white/10`}
                        />
                      ) : (
                        <div className={`w-14 h-14 bg-gradient-to-br ${accent} rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-[0_0_15px_rgba(0,0,0,0.3)] flex-shrink-0`}>
                          {executor.name.charAt(0)}
                        </div>
                      )}
                      <div className="ml-3 flex-1 min-w-0">
                        <h3 className="font-bold text-base text-white mb-0.5 group-hover:text-sky-300 transition-colors leading-tight">{executor.name}</h3>
                        <div className="flex items-center text-slate-500 mb-2 text-xs">
                          <MapPin className="w-3 h-3 mr-1 flex-shrink-0" />
                          {executor.city}
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex items-center bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-lg gap-1">
                            <Star className="w-3.5 h-3.5 text-amber-400 fill-current flex-shrink-0" />
                            <span className="font-bold text-white text-xs">{executor.rating.toFixed(1)}</span>
                          </div>
                          <div className="text-xs text-slate-500">{executor.completedOrders} замовлень</div>
                        </div>
                      </div>
                    </div>

                    <p className="text-slate-400 text-xs mb-3 leading-relaxed line-clamp-2">{executor.description}</p>

                    {(executor.printer_models?.length || executor.printer_count || executor.max_print_size) && (
                      <div className="bg-white/3 border border-sky-500/10 rounded-xl p-3 mb-3 space-y-1.5">
                        {executor.printer_models && executor.printer_models.length > 0 && (
                          <div className="flex items-center gap-2 text-xs text-slate-500">
                            <span className="text-slate-600 flex-shrink-0">Принтери:</span>
                            <span className="text-slate-300 truncate">{executor.printer_models.join(', ')}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-4 text-xs">
                          {executor.printer_count != null && executor.printer_count > 0 && (
                            <span className="text-slate-500">
                              <span className="text-white font-semibold">{executor.printer_count}</span> {executor.printer_count === 1 ? 'принтер' : 'принтери'}
                            </span>
                          )}
                          {executor.max_print_size && (
                            <span className="text-slate-500">
                              Макс: <span className="text-sky-400 font-medium">{executor.max_print_size}</span>
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {displayMaterials.slice(0, 5).map((material) => (
                        <span key={material} className="bg-sky-500/10 text-sky-400 border border-sky-500/20 px-2 py-0.5 rounded-lg text-xs font-medium">
                          {material}
                        </span>
                      ))}
                      {displayMaterials.length > 5 && (
                        <span className="bg-white/5 text-slate-500 border border-white/10 px-2 py-0.5 rounded-lg text-xs">
                          +{displayMaterials.length - 5}
                        </span>
                      )}
                    </div>

                    <div className="mt-auto">
                      <Link
                        to={`/performer/${executor.id}`}
                        className="btn-tech-outline w-full py-2.5 rounded-xl text-sm flex items-center justify-center gap-2"
                      >
                        <UserCircle className="w-4 h-4" />
                        Переглянути профіль
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ───── COMMUNITY ───── */}
      <section className="py-20 bg-[#050911] border-b border-sky-500/10 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_80%,rgba(14,165,233,0.06)_0%,transparent_60%)]" />
        <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 bg-sky-500/10 border border-sky-500/25 text-sky-300 px-4 py-2 rounded-full text-sm font-medium mb-6">
            <Users className="w-4 h-4" />
            Спільнота
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4" style={{fontFamily: "'Space Grotesk', sans-serif"}}>
            Приєднуйся до <span className="text-gradient-cyan">спільноти</span>
          </h2>
          <p className="text-slate-400 text-lg mb-10 max-w-xl mx-auto">
            Спілкування, замовлення та 3D-друк в одному місці
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="https://t.me/PrintHubUA"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-3 px-8 py-4 rounded-xl text-base font-semibold bg-sky-500/10 border border-sky-500/30 text-sky-300 hover:bg-sky-500/20 hover:border-sky-400/50 transition-all duration-200 active-press"
            >
              <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.447 1.394c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.242-.213-.054-.333-.373-.12L8.32 13.617l-2.96-.924c-.643-.204-.657-.643.136-.953l11.57-4.461c.537-.194 1.006.131.828.942z"/>
              </svg>
              Telegram
            </a>
            <a
              href="https://facebook.com/PrintHubUaPortal/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-3 px-8 py-4 rounded-xl text-base font-semibold bg-blue-600/10 border border-blue-500/30 text-blue-400 hover:bg-blue-600/20 hover:border-blue-400/50 transition-all duration-200 active-press"
            >
              <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
              Facebook
            </a>
          </div>
        </div>
      </section>

      {/* ───── EARNINGS ───── */}
      <section className="py-20 bg-[#070b14] relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,rgba(14,165,233,0.07)_0%,transparent_70%)]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-sky-500/10 border border-sky-500/20 rounded-2xl mb-6">
              <Wallet className="w-7 h-7 text-sky-400" />
            </div>
            <h2 className="text-4xl font-bold text-white mb-4" style={{fontFamily: "'Space Grotesk', sans-serif"}}>
              Скільки можна <span className="text-gradient-cyan">заробити</span>
            </h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              Використовуйте свій 3D-принтер для заробітку. Реальні ціни на ринку
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {[
              {
                icon: Package, color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20',
                title: 'Прості деталі', price: '200–500 грн', unit: 'за замовлення',
                items: ['Підставки, тримачі', 'Дрібні запчастини', 'Декоративні елементи'], itemColor: 'text-emerald-400',
              },
              {
                icon: Layers, color: 'text-sky-400', bg: 'bg-sky-500/10', border: 'border-sky-500/30',
                title: 'Корпуси', price: '500–1500 грн', unit: 'за замовлення',
                items: ['Корпуси для електроніки', 'Автозапчастини', 'Функціональні деталі'], itemColor: 'text-sky-400',
                featured: true,
              },
              {
                icon: TrendingUp, color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20',
                title: 'Складні проекти', price: '2000+ грн', unit: 'за замовлення',
                items: ['Прототипи виробів', 'Фігурки з деталізацією', 'Великі серії'], itemColor: 'text-amber-400',
              },
            ].map(({ icon: Icon, color, bg, border, title, price, unit, items, itemColor, featured }, i) => (
              <div key={i} className={`tech-card rounded-2xl p-7 hover-lift ${featured ? 'border-sky-500/30 shadow-[0_0_30px_rgba(56,189,248,0.08)]' : ''}`}>
                <div className={`inline-flex items-center justify-center w-12 h-12 ${bg} border ${border} rounded-xl mb-4`}>
                  <Icon className={`w-6 h-6 ${color}`} />
                </div>
                <h3 className="text-lg font-bold text-white mb-1">{title}</h3>
                <div className={`text-3xl font-bold mb-1 ${color}`} style={{fontFamily: "'Space Grotesk', sans-serif"}}>{price}</div>
                <p className="text-slate-500 text-sm mb-5">{unit}</p>
                <ul className="space-y-2">
                  {items.map((item, ii) => (
                    <li key={ii} className="flex items-center gap-2 text-sm text-slate-400">
                      <CheckCircle className={`w-4 h-4 ${itemColor} flex-shrink-0`} />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="text-center">
            <button
              onClick={handleBecomeExecutor}
              className="btn-tech-primary inline-flex items-center gap-3 px-10 py-5 rounded-2xl text-lg active-press"
            >
              <DollarSign className="w-6 h-6" />
              Почати заробляти
            </button>
            <p className="text-slate-600 mt-5 text-sm">
              Приєднуйтесь до спільноти виконавців та отримуйте замовлення вже сьогодні
            </p>
          </div>
        </div>
      </section>

    </div>
  );
}
