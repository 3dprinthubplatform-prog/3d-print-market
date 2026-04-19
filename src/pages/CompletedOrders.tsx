import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { CheckCircle, MapPin, Calendar, Package, ArrowLeft, Trophy } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { Order } from '../types/database';

export default function CompletedOrders() {
  const navigate = useNavigate();
  const { user, profile, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const isExecutor =
    profile?.active_role === 'executor' ||
    profile?.user_type === 'executor' ||
    profile?.user_type === 'both';

  useEffect(() => {
    if (authLoading) return;
    if (user && isExecutor) {
      loadCompletedOrders();
    } else {
      setLoading(false);
    }
  }, [user, profile, authLoading]);

  const loadCompletedOrders = async () => {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('selected_executor_id', user!.id)
        .eq('status', 'completed')
        .order('updated_at', { ascending: false });

      if (error) throw error;
      if (data) setOrders(data);
    } catch (error) {
      console.error('Error loading completed orders:', error);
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

  if (!user || !isExecutor) {
    return (
      <div className="min-h-screen bg-[#070b14] flex items-center justify-center">
        <div className="text-center px-4">
          <p className="text-slate-400 mb-6 text-lg">Будь ласка, увійдіть як виконавець</p>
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

  return (
    <div className="min-h-screen bg-[#070b14] py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate('/executor-dashboard')}
            className="flex items-center gap-2 text-slate-500 hover:text-sky-300 text-sm font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Кабінет виконавця
          </button>
        </div>

        <div className="flex items-center gap-4 mb-8">
          <div className="w-10 h-10 bg-emerald-500/15 border border-emerald-500/25 rounded-xl flex items-center justify-center">
            <Trophy className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h1
              className="text-2xl sm:text-3xl font-bold text-white"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Виконані замовлення
            </h1>
            <p className="text-slate-500 text-sm mt-0.5">
              Всього виконано:{' '}
              <span className="text-white font-semibold">{orders.length}</span>
            </p>
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="tech-card rounded-2xl p-16 text-center">
            <div className="w-14 h-14 bg-slate-500/10 border border-slate-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Package className="w-7 h-7 text-slate-600" />
            </div>
            <p className="text-slate-500 text-lg mb-2">Поки що немає виконаних замовлень</p>
            <p className="text-slate-600 text-sm mb-6">
              Беріть замовлення та виконуйте їх — вони з'являться тут
            </p>
            <Link
              to="/orders"
              className="btn-tech-primary px-6 py-2.5 rounded-xl text-sm inline-block"
            >
              Переглянути замовлення
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Link
                key={order.id}
                to={`/orders/${order.id}`}
                className="group block rounded-2xl overflow-hidden border border-emerald-500/15 hover:border-emerald-500/35 bg-emerald-500/3 hover:bg-emerald-500/6 transition-all"
              >
                <div className="h-0.5 bg-gradient-to-r from-emerald-500/60 to-teal-400/40" />
                <div className="p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-emerald-500/15 border border-emerald-500/25 rounded-full text-xs font-semibold text-emerald-400">
                          <CheckCircle className="w-3 h-3" />
                          Виконано
                        </span>
                      </div>
                      <h3
                        className="text-lg font-bold text-white group-hover:text-emerald-300 transition-colors mb-1"
                        style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                      >
                        {order.title}
                      </h3>
                      <p className="text-slate-500 text-sm mb-4 line-clamp-2">{order.description}</p>
                      <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600">
                        <span className="flex items-center gap-1.5">
                          <Package className="w-3.5 h-3.5" />
                          {order.material}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5" />
                          {order.city}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5" />
                          Дедлайн: {new Date(order.deadline).toLocaleDateString('uk-UA')}
                        </span>
                        {order.updated_at && (
                          <span className="text-slate-700 text-xs">
                            Виконано:{' '}
                            {new Date(order.updated_at).toLocaleDateString('uk-UA')}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex-shrink-0 text-right">
                      <div className="text-xs text-slate-600 mb-1">Бюджет</div>
                      <div
                        className="text-2xl font-bold text-emerald-400"
                        style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                      >
                        {order.budget} грн
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
