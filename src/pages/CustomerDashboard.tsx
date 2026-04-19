import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Plus, MessageSquare, Star, Clock, Package, Pencil, Trash2, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { Order, Proposal, Profile } from '../types/database';

type ProposalWithProfile = Proposal & { executor: Profile };

const statusColors: Record<string, string> = {
  open: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25',
  in_progress: 'bg-sky-500/15 text-sky-400 border border-sky-500/25',
  completed: 'bg-slate-500/15 text-slate-400 border border-slate-500/25',
  cancelled: 'bg-red-500/15 text-red-400 border border-red-500/25',
};

const statusLabels: Record<string, string> = {
  open: 'Відкрите',
  in_progress: 'В роботі',
  completed: 'Завершено',
  cancelled: 'Скасовано',
};

export default function CustomerDashboard() {
  const navigate = useNavigate();
  const { user, profile, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [proposals, setProposals] = useState<ProposalWithProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingOrderId, setDeletingOrderId] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState<string | null>(null);

  const isCustomer =
    profile?.active_role === 'customer' ||
    profile?.user_type === 'customer' ||
    profile?.user_type === 'both';

  useEffect(() => {
    if (!authLoading && user && profile && isCustomer) {
      loadData();
    } else if (!authLoading && (!user || (profile && !isCustomer))) {
      setLoading(false);
    }
  }, [user, profile, authLoading]);

  const loadData = async () => {
    try {
      const { data: ordersData } = await supabase
        .from('orders')
        .select('*')
        .eq('customer_id', user!.id)
        .order('created_at', { ascending: false });

      if (ordersData) {
        setOrders(ordersData);
        const orderIds = ordersData.map((o) => o.id);
        if (orderIds.length > 0) {
          const { data: proposalsData } = await supabase
            .from('proposals')
            .select('*, executor:profiles(*)')
            .in('order_id', orderIds);
          if (proposalsData) {
            setProposals(proposalsData as ProposalWithProfile[]);
          }
        }
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    setDeletingOrderId(orderId);
    try {
      const { error } = await supabase.from('orders').delete().eq('id', orderId);
      if (error) throw error;
      setShowDeleteModal(null);
      await loadData();
    } catch (error: any) {
      console.error('Error deleting order:', error);
      alert('Помилка: ' + error.message);
    } finally {
      setDeletingOrderId(null);
    }
  };

  const handleSelectExecutor = async (orderId: string, executorId: string) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ selected_executor_id: executorId, status: 'in_progress' })
        .eq('id', orderId);
      if (error) throw error;
      await loadData();
      alert('Виконавця обрано!');
    } catch (error: any) {
      console.error('Error selecting executor:', error);
      alert('Помилка: ' + error.message);
    }
  };

  if (authLoading || loading || (user && !profile)) {
    return (
      <div className="min-h-screen bg-[#070b14] flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-sky-500/30 border-t-sky-400 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-500">Завантаження...</p>
        </div>
      </div>
    );
  }

  if (!user || !isCustomer) {
    return (
      <div className="min-h-screen bg-[#070b14] flex items-center justify-center">
        <div className="text-center px-4">
          <p className="text-slate-400 mb-6 text-lg">Будь ласка, увійдіть як замовник</p>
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

  const orderToDelete = orders.find((o) => o.id === showDeleteModal);

  return (
    <div className="min-h-screen bg-[#070b14] py-8">
      {showDeleteModal && orderToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => !deletingOrderId && setShowDeleteModal(null)}
          />
          <div className="relative tech-card rounded-2xl p-6 sm:p-8 max-w-md w-full shadow-[0_0_60px_rgba(0,0,0,0.6)]">
            <button
              onClick={() => setShowDeleteModal(null)}
              disabled={!!deletingOrderId}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center text-slate-500 hover:text-white hover:bg-white/10 rounded-lg transition-all disabled:opacity-40"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-4 mb-5">
              <div className="w-12 h-12 bg-red-500/15 border border-red-500/25 rounded-2xl flex items-center justify-center flex-shrink-0">
                <Trash2 className="w-6 h-6 text-red-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                  Скасувати замовлення
                </h3>
                <p className="text-slate-500 text-sm mt-0.5">Підтвердіть видалення</p>
              </div>
            </div>
            <div className="bg-red-500/8 border border-red-500/20 rounded-xl p-4 mb-5 flex items-start gap-3">
              <Trash2 className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-red-400/90 text-sm leading-relaxed">
                Замовлення буде <strong className="text-red-400">назавжди видалено</strong> з бази даних. Цю дію неможливо скасувати.
              </p>
            </div>
            <div className="p-4 bg-white/3 border border-sky-500/10 rounded-xl mb-6">
              <div className="text-xs text-slate-500 mb-1">Замовлення</div>
              <div className="font-semibold text-white text-sm">{orderToDelete.title}</div>
              <div className="text-sky-400 font-bold text-lg mt-1">{orderToDelete.budget} грн</div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteModal(null)}
                disabled={!!deletingOrderId}
                className="flex-1 px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-sky-500/10 text-slate-400 hover:text-white text-sm font-medium transition-all disabled:opacity-40"
              >
                Скасувати
              </button>
              <button
                onClick={() => handleDeleteOrder(showDeleteModal)}
                disabled={!!deletingOrderId}
                className="flex-1 px-4 py-3 rounded-xl bg-red-500/20 hover:bg-red-500/30 border border-red-500/35 hover:border-red-500/55 text-red-400 hover:text-red-300 text-sm font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {deletingOrderId ? (
                  <>
                    <div className="w-4 h-4 border-2 border-red-400/30 border-t-red-400 rounded-full animate-spin" />
                    Видалення...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    Видалити
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              Мої замовлення
            </h1>
            <p className="text-slate-500 text-sm">Керуйте своїми замовленнями та переглядайте пропозиції</p>
          </div>
          <Link
            to="/create-order"
            className="btn-tech-accent px-6 py-3 rounded-xl text-sm font-semibold flex items-center gap-2 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            Створити замовлення
          </Link>
        </div>

        {orders.length === 0 ? (
          <div className="tech-card rounded-2xl p-16 text-center">
            <Package className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-500 text-lg mb-6">У вас ще немає замовлень</p>
            <Link
              to="/create-order"
              className="btn-tech-accent px-8 py-3 rounded-xl inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Створити перше замовлення
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => {
              const orderProposals = proposals.filter((p) => p.order_id === order.id);

              return (
                <div key={order.id} className="tech-card rounded-2xl overflow-hidden">
                  <div className="h-0.5 bg-gradient-to-r from-sky-500/40 to-cyan-500/20" />
                  <div className="p-6">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-3 mb-2">
                          <Link
                            to={`/orders/${order.id}`}
                            className="text-xl font-bold text-white hover:text-sky-300 transition-colors"
                            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                          >
                            {order.title}
                          </Link>
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusColors[order.status] || statusColors.open}`}>
                            {statusLabels[order.status] || order.status}
                          </span>
                          {order.status === 'open' && (
                            <>
                              <Link
                                to={`/orders/${order.id}/edit`}
                                className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/20 hover:border-sky-500/35 text-sky-400 hover:text-sky-300 text-xs font-medium transition-all"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                Редагувати
                              </Link>
                              <button
                                onClick={() => setShowDeleteModal(order.id)}
                                className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 hover:border-red-500/35 text-red-400 hover:text-red-300 text-xs font-medium transition-all"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Скасувати
                              </button>
                            </>
                          )}
                        </div>
                        <p className="text-slate-500 text-sm line-clamp-2">{order.description}</p>
                      </div>
                      <div className="text-left sm:text-right flex-shrink-0">
                        <div className="text-xs text-slate-600 mb-1">Бюджет</div>
                        <div className="text-2xl font-bold text-sky-400" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                          {order.budget} грн
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500 mb-4">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-600" />
                        <span>До {new Date(order.deadline).toLocaleDateString('uk-UA')}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MessageSquare className="w-3.5 h-3.5 text-slate-600" />
                        <span>{orderProposals.length} пропозицій</span>
                      </div>
                    </div>

                    {orderProposals.length > 0 && (
                      <div className="border-t border-sky-500/10 pt-4 mt-1">
                        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Пропозиції</h3>
                        <div className="space-y-3">
                          {orderProposals.map((proposal) => (
                            <div
                              key={proposal.id}
                              className="flex items-start justify-between gap-4 p-4 bg-white/3 border border-sky-500/10 rounded-xl hover:border-sky-500/20 transition-colors"
                            >
                              <div className="flex items-center gap-3 flex-1 min-w-0">
                                <div className="w-10 h-10 bg-gradient-to-br from-sky-500 to-cyan-400 rounded-xl flex items-center justify-center text-white font-bold flex-shrink-0 shadow-[0_0_10px_rgba(56,189,248,0.2)]">
                                  {proposal.executor.full_name.charAt(0)}
                                </div>
                                <div className="min-w-0">
                                  <div className="font-semibold text-white text-sm">{proposal.executor.full_name}</div>
                                  <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                                    <Star className="w-3 h-3 text-amber-400 fill-current" />
                                    <span>{proposal.executor.rating.toFixed(1)}</span>
                                    <span>·</span>
                                    <span>{proposal.price} грн</span>
                                    <span>·</span>
                                    <span>{proposal.delivery_days} днів</span>
                                  </div>
                                  {proposal.comment && (
                                    <p className="text-xs text-slate-500 mt-1 line-clamp-1">{proposal.comment}</p>
                                  )}
                                </div>
                              </div>
                              {order.status === 'open' && (
                                <button
                                  onClick={() => handleSelectExecutor(order.id, proposal.executor_id)}
                                  className="btn-tech-primary px-4 py-2 rounded-xl text-xs font-semibold flex-shrink-0"
                                >
                                  Обрати
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
