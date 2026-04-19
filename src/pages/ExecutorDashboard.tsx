import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Star, MapPin, Printer, Award, TrendingUp, Crown, Package, ChevronRight, UserPlus, ArrowRight, Zap, Calendar, Trophy } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { Order, Proposal } from '../types/database';

type ProposalWithOrder = Proposal & { order: Order };

export default function ExecutorDashboard() {
  const navigate = useNavigate();
  const { user, profile, loading: authLoading } = useAuth();
  const [myProposals, setMyProposals] = useState<ProposalWithOrder[]>([]);
  const [takenOrders, setTakenOrders] = useState<Order[]>([]);
  const [availableOrders, setAvailableOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const isExecutor =
    profile?.active_role === 'executor' ||
    profile?.user_type === 'executor' ||
    profile?.user_type === 'both';

  useEffect(() => {
    if (authLoading) return;
    if (user && profile && isExecutor) {
      loadData();
    } else {
      setLoading(false);
    }
  }, [user, profile, authLoading]);

  const loadData = async () => {
    try {
      const { data: proposalsData } = await supabase
        .from('proposals')
        .select('*, order:orders(*)')
        .eq('executor_id', user!.id)
        .order('created_at', { ascending: false });

      if (proposalsData) setMyProposals(proposalsData as ProposalWithOrder[]);

      const { data: takenData } = await supabase
        .from('orders')
        .select('*')
        .eq('selected_executor_id', user!.id)
        .eq('status', 'in_progress')
        .order('updated_at', { ascending: false });

      if (takenData) setTakenOrders(takenData);

      const { data: ordersData } = await supabase
        .from('orders')
        .select('*')
        .eq('status', 'open')
        .order('created_at', { ascending: false })
        .limit(10);

      if (ordersData) setAvailableOrders(ordersData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-[#070b14] flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-sky-500/30 border-t-sky-400 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-500">Завантаження...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#070b14] flex items-center justify-center">
        <div className="text-center px-4">
          <p className="text-slate-400 mb-6 text-lg">Будь ласка, увійдіть щоб продовжити</p>
          <button
            onClick={() => navigate('/auth')}
            className="btn-tech-primary px-10 py-4 rounded-xl text-base"
          >
            Увійти
          </button>
        </div>
      </div>
    );
  }

  if (!isExecutor) {
    const hasFilledExecutorForm = !!(profile?.bio || (profile?.printer_models && profile.printer_models.length > 0));
    if (hasFilledExecutorForm) {
      navigate(`/performer/${user.id}`);
      return null;
    }
    return (
      <div className="min-h-screen bg-[#070b14] flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center">
          <div className="w-16 h-16 bg-sky-500/15 border border-sky-500/25 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <UserPlus className="w-8 h-8 text-sky-400" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-3" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Стати виконавцем
          </h2>
          <p className="text-slate-400 mb-8 leading-relaxed">
            Заповніть профіль виконавця, щоб отримувати замовлення та працювати з клієнтами на платформі.
          </p>
          <button
            onClick={() => navigate('/profile?tab=executor')}
            className="inline-flex items-center gap-2 btn-tech-primary px-8 py-3.5 rounded-xl text-sm font-bold"
          >
            Заповнити профіль виконавця
            <ArrowRight className="w-4 h-4" />
          </button>
          <p className="text-slate-600 text-xs mt-5">
            Після заповнення профілю ви отримаєте доступ до кабінету виконавця
          </p>
        </div>
      </div>
    );
  }

  const levelBadgeCls =
    profile.executor_level === 'Топ'
      ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-white'
      : profile.executor_level === 'Про'
      ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
      : profile.executor_level === 'Базовий'
      ? 'bg-slate-500/20 text-slate-300 border border-slate-500/30'
      : 'bg-white/5 text-slate-400 border border-white/10';

  return (
    <div className="min-h-screen bg-[#070b14] py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              Кабінет виконавця
            </h1>
            <p className="text-slate-500 text-sm mb-5">Знаходьте замовлення та керуйте пропозиціями</p>
            <div className="bg-amber-500/8 border border-amber-500/20 rounded-xl p-4">
              <p className="text-sm text-amber-400/80">
                Ви самостійно домовляєтесь із замовником про оплату та умови виконання.
              </p>
            </div>
          </div>

          <div className="tech-card rounded-2xl overflow-hidden">
            <div className="h-0.5 bg-gradient-to-r from-sky-500 to-cyan-400" />
            <div className="p-6">
              <div className="flex items-center gap-4 mb-5">
                <div className="w-14 h-14 bg-gradient-to-br from-sky-500 to-cyan-400 rounded-2xl flex items-center justify-center text-white font-bold text-2xl shadow-[0_0_20px_rgba(56,189,248,0.3)] flex-shrink-0">
                  {profile.full_name.charAt(0)}
                </div>
                <div>
                  <h2 className="font-bold text-white text-lg">{profile.full_name}</h2>
                  <div className="flex items-center gap-1.5 text-sm text-slate-500 mt-0.5">
                    <Star className="w-3.5 h-3.5 text-amber-400 fill-current" />
                    <span>{profile.rating.toFixed(1)}</span>
                  </div>
                  {profile.early_access && (
                    <div className="inline-flex items-center gap-1 bg-gradient-to-r from-amber-400 to-orange-500 text-white px-2 py-0.5 rounded-full text-xs font-bold mt-1.5">
                      <Crown className="w-3 h-3" />
                      Ранній учасник
                    </div>
                  )}
                </div>
              </div>

              {profile.early_access && (
                <div className="bg-amber-500/8 border border-amber-500/20 rounded-xl p-3 mb-4 flex items-start gap-2">
                  <Crown className="w-3.5 h-3.5 text-amber-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-400/80 leading-relaxed">
                    Отримує <strong className="text-amber-400">0% комісії</strong> на перші 5 замовлень після запуску
                  </p>
                </div>
              )}

              <div className="space-y-3 pb-4 mb-4 border-b border-sky-500/10">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <Award className="w-3.5 h-3.5" />
                    Рівень
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${levelBadgeCls}`}>
                    {profile.executor_level}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <TrendingUp className="w-3.5 h-3.5" />
                    Комісія
                  </div>
                  <span className="text-base font-bold text-emerald-400">{profile.commission_rate}%</span>
                </div>
              </div>

              <div className="space-y-2.5 text-sm">
                {profile.city && (
                  <div className="flex items-center gap-2 text-slate-500">
                    <MapPin className="w-3.5 h-3.5" />
                    {profile.city}
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <div className="text-slate-500">Виконано: <span className="text-white font-medium">{profile.completed_orders_count}</span> замовлень</div>
                  <Link
                    to="/completed-orders"
                    className="flex items-center gap-1 text-xs text-emerald-400 hover:text-emerald-300 transition-colors font-medium"
                  >
                    <Trophy className="w-3 h-3" />
                    Переглянути
                  </Link>
                </div>
                {profile.materials && profile.materials.length > 0 && (
                  <div>
                    <div className="text-slate-600 mb-1.5 text-xs uppercase tracking-wider">Матеріали</div>
                    <div className="flex flex-wrap gap-1.5">
                      {profile.materials.map((material) => (
                        <span key={material} className="bg-sky-500/10 text-sky-400 border border-sky-500/20 px-2 py-0.5 rounded-lg text-xs">
                          {material}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {profile.printers && profile.printers.length > 0 && (
                  <div>
                    <div className="flex items-center gap-1.5 text-slate-600 mb-1 text-xs uppercase tracking-wider">
                      <Printer className="w-3 h-3" />
                      Принтери
                    </div>
                    <div className="text-xs text-slate-500">{profile.printers.join(', ')}</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {takenOrders.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-7 h-7 bg-emerald-500/15 border border-emerald-500/25 rounded-lg flex items-center justify-center">
                <Zap className="w-3.5 h-3.5 text-emerald-400" />
              </div>
              <h2 className="text-xl font-bold text-white" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                Замовлення в роботі <span className="text-slate-500 font-normal text-base">({takenOrders.length})</span>
              </h2>
            </div>
            <div className="space-y-4">
              {takenOrders.map((order) => (
                <Link
                  key={order.id}
                  to={`/orders/${order.id}`}
                  className="group block rounded-2xl overflow-hidden border border-emerald-500/20 hover:border-emerald-500/40 bg-emerald-500/5 hover:bg-emerald-500/8 transition-all"
                >
                  <div className="h-0.5 bg-gradient-to-r from-emerald-500 to-teal-400" />
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-500/15 border border-emerald-500/25 rounded-full text-xs font-semibold text-emerald-400">
                            <Zap className="w-3 h-3" />
                            В роботі
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-white group-hover:text-emerald-300 transition-colors mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                          {order.title}
                        </h3>
                        <p className="text-slate-500 text-sm mb-3 line-clamp-2">{order.description}</p>
                        <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
                          <span>{order.material}</span>
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5" />
                            {order.city}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            До {new Date(order.deadline).toLocaleDateString('uk-UA')}
                          </span>
                        </div>
                      </div>
                      <div className="flex-shrink-0 text-right">
                        <div className="text-xs text-slate-600 mb-1">Бюджет</div>
                        <div className="text-2xl font-bold text-emerald-400" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                          {order.budget} грн
                        </div>
                        <ChevronRight className="w-4 h-4 text-emerald-500 ml-auto mt-1 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="mb-8">
          <h2 className="text-xl font-bold text-white mb-4" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Мої пропозиції <span className="text-slate-500 font-normal text-base">({myProposals.length})</span>
          </h2>
          {myProposals.length === 0 ? (
            <div className="tech-card rounded-2xl p-12 text-center">
              <Package className="w-10 h-10 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-500 mb-5">У вас ще немає пропозицій</p>
              <Link to="/orders" className="btn-tech-primary px-6 py-2.5 rounded-xl text-sm">
                Переглянути замовлення
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {myProposals.map((proposal) => {
                const order = proposal.order;
                const isSelected = order.selected_executor_id === user!.id;
                const proposalStatus = order.status === 'open'
                  ? { label: 'Очікує', cls: 'bg-slate-500/15 text-slate-400 border border-slate-500/25' }
                  : isSelected
                  ? { label: 'Обрано вас!', cls: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25' }
                  : { label: 'Обрано іншого', cls: 'bg-red-500/10 text-red-400 border border-red-500/20' };

                return (
                  <div key={proposal.id} className="tech-card rounded-2xl p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <Link
                          to={`/orders/${order.id}`}
                          className="text-lg font-bold text-white hover:text-sky-300 transition-colors block mb-1"
                          style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                        >
                          {order.title}
                        </Link>
                        <p className="text-slate-500 text-sm mb-3 line-clamp-2">{order.description}</p>
                        <div className="text-sm text-slate-500">
                          Ваша пропозиція:{' '}
                          <span className="font-semibold text-sky-400">{proposal.price} грн</span>
                          {' '}·{' '}
                          <span>{proposal.delivery_days} днів</span>
                        </div>
                        {proposal.comment && (
                          <p className="text-xs text-slate-600 mt-1">{proposal.comment}</p>
                        )}
                      </div>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold flex-shrink-0 ${proposalStatus.cls}`}>
                        {proposalStatus.label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div>
          <h2 className="text-xl font-bold text-white mb-4" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Доступні замовлення <span className="text-slate-500 font-normal text-base">({availableOrders.length})</span>
          </h2>
          <div className="space-y-4">
            {availableOrders.map((order) => (
              <Link
                key={order.id}
                to={`/orders/${order.id}`}
                className="tech-card rounded-2xl p-5 block group"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold text-white group-hover:text-sky-300 transition-colors mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                      {order.title}
                    </h3>
                    <p className="text-slate-500 text-sm mb-3 line-clamp-2">{order.description}</p>
                    <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
                      <span>{order.material}</span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {order.city}
                      </span>
                      <span>До {new Date(order.deadline).toLocaleDateString('uk-UA')}</span>
                    </div>
                  </div>
                  <div className="flex-shrink-0 text-right">
                    <div className="text-xs text-slate-600 mb-1">Бюджет</div>
                    <div className="text-2xl font-bold text-sky-400" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                      {order.budget} грн
                    </div>
                    <ChevronRight className="w-4 h-4 text-sky-500 ml-auto mt-1 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
