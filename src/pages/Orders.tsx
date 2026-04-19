import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { MapPin, Calendar, Package, Sparkles, AlertCircle, Cpu, Eye } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Order } from '../types/database';

const statusColors = {
  open: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25',
  in_progress: 'bg-sky-500/15 text-sky-400 border border-sky-500/25',
  completed: 'bg-slate-500/15 text-slate-400 border border-slate-500/25',
  cancelled: 'bg-red-500/15 text-red-400 border border-red-500/25',
};

const statusLabels = {
  open: 'Відкрите',
  in_progress: 'В роботі',
  completed: 'Завершено',
  cancelled: 'Скасовано',
};

const isNew = (createdAt: string) => {
  const created = new Date(createdAt);
  const now = new Date();
  return (now.getTime() - created.getTime()) / (1000 * 60 * 60) <= 24;
};

const isUrgent = (deadline: string) => {
  const deadlineDate = new Date(deadline);
  const now = new Date();
  const daysDiff = (deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
  return daysDiff <= 3 && daysDiff >= 0;
};

export default function Orders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadOrders(); }, []);

  const loadOrders = async () => {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .in('status', ['open', 'in_progress'])
        .order('created_at', { ascending: false });
      if (error) throw error;
      if (data) {
        const sorted = [...data].sort((a, b) => {
          const aBoost = a.boosted_at ? new Date(a.boosted_at).getTime() : 0;
          const bBoost = b.boosted_at ? new Date(b.boosted_at).getTime() : 0;
          if (aBoost !== bBoost) return bBoost - aBoost;
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        });
        setOrders(sorted);
      }
    } catch (error) {
      console.error('Error loading orders:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070b14] py-8">
        <div className="max-w-7xl mx-auto px-4 text-center py-24">
          <div className="w-8 h-8 border-2 border-sky-500/30 border-t-sky-400 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-500">Завантаження...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070b14]">
      <div
        className="relative flex items-end border-b border-sky-500/10 pt-32 pb-0"
        style={{backgroundImage: "url('https://images.pexels.com/photos/3862130/pexels-photo-3862130.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop')", backgroundSize: 'cover', backgroundPosition: 'center', backgroundAttachment: 'scroll'}}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/40 to-[#070b14]" />
        <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 bg-sky-500/15 border border-sky-500/25 rounded-lg flex items-center justify-center">
              <Cpu className="w-4 h-4 text-sky-400" />
            </div>
            <span className="text-sky-400 text-sm font-medium uppercase tracking-widest">Маркетплейс</span>
          </div>
          <h1 className="text-4xl font-bold text-white mb-2" style={{fontFamily: "'Space Grotesk', sans-serif"}}>
            Всі замовлення
          </h1>
          <p className="text-slate-300 text-lg">Знайди цікаве замовлення та залиши пропозицію</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {orders.length === 0 ? (
          <div className="tech-card rounded-2xl p-16 text-center">
            <Package className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-500 text-lg">Поки що немає замовлень</p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Link
                key={order.id}
                to={`/orders/${order.id}`}
                className="tech-card rounded-2xl p-6 block group"
              >
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-3">
                      <h2 className="text-xl font-semibold text-white group-hover:text-sky-300 transition-colors flex-1 min-w-0" style={{fontFamily: "'Space Grotesk', sans-serif"}}>
                        {order.title}
                      </h2>
                      <div className="flex flex-wrap gap-2 items-center sm:justify-end flex-shrink-0">
                        {isNew(order.created_at) && (
                          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/25 flex items-center gap-1">
                            <Sparkles className="w-3 h-3" /> Нове
                          </span>
                        )}
                        {isUrgent(order.deadline) && (
                          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-red-500/15 text-red-400 border border-red-500/25 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" /> Терміново
                          </span>
                        )}
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${statusColors[order.status]}`}>
                          {statusLabels[order.status]}
                        </span>
                      </div>
                    </div>
                    <p className="text-slate-400 mb-4 line-clamp-2 text-sm leading-relaxed">{order.description}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
                      <div className="flex items-center text-slate-500 gap-2">
                        <Package className="w-4 h-4 text-slate-600 flex-shrink-0" />
                        <span className="truncate">{order.material}, {order.color}</span>
                      </div>
                      <div className="flex items-center text-slate-500 gap-2">
                        <MapPin className="w-4 h-4 text-slate-600 flex-shrink-0" />
                        <span className="truncate">{order.city}</span>
                      </div>
                      <div className="flex items-center text-slate-500 gap-2">
                        <Calendar className="w-4 h-4 text-slate-600 flex-shrink-0" />
                        <span className="truncate">До {new Date(order.deadline).toLocaleDateString('uk-UA')}</span>
                      </div>
                      <div className="flex items-center text-slate-500 gap-2">
                        <Eye className="w-4 h-4 text-slate-600 flex-shrink-0" />
                        <span>{order.views_count ?? 0} переглядів</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 sm:gap-3 flex-shrink-0 sm:ml-4">
                    <div className="text-left sm:text-right">
                      <div className="text-xs text-slate-600 mb-0.5">Бюджет</div>
                      <div className="text-2xl sm:text-3xl font-bold text-sky-400" style={{fontFamily: "'Space Grotesk', sans-serif"}}>
                        {order.budget} грн
                      </div>
                    </div>
                    <span className="text-sky-400 group-hover:text-sky-300 font-semibold text-sm whitespace-nowrap transition-colors">
                      Детальніше →
                    </span>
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
