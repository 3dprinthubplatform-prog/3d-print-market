import { useParams, Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import {
  Star, MapPin, ArrowLeft, Award, Package,
  CheckCircle, MessageCircle, Printer, Layers, Users,
  Phone, Send, Maximize2
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Profile, Review } from '../types/database';
import { useAuth } from '../context/AuthContext';

type ReviewWithCustomer = Review & { customer: Profile };

function StarRating({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'lg' }) {
  const cls = size === 'lg' ? 'w-5 h-5' : 'w-3.5 h-3.5';
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${cls} ${star <= Math.round(rating) ? 'text-amber-400 fill-current' : 'text-slate-700 fill-current'}`}
        />
      ))}
    </div>
  );
}

const levelBadgeStyle = (level: string) => {
  if (level === 'Топ') return 'bg-amber-500/15 text-amber-400 border-amber-500/25';
  if (level === 'Досвідчений') return 'bg-sky-500/15 text-sky-400 border-sky-500/25';
  return 'bg-white/8 text-slate-400 border-white/10';
};

export default function ExecutorProfile() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [executor, setExecutor] = useState<Profile | null>(null);
  const [reviews, setReviews] = useState<ReviewWithCustomer[]>([]);
  const [loading, setLoading] = useState(true);
  const [startingChat, setStartingChat] = useState(false);

  useEffect(() => {
    if (id) loadExecutor(id);
  }, [id]);

  const loadExecutor = async (executorId: string) => {
    try {
      const [profileRes, reviewsRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', executorId).maybeSingle(),
        supabase
          .from('reviews')
          .select('*, customer:profiles!reviews_customer_id_fkey(*)')
          .eq('executor_id', executorId)
          .order('created_at', { ascending: false }),
      ]);
      if (profileRes.data) setExecutor(profileRes.data);
      if (reviewsRes.data) setReviews(reviewsRes.data as ReviewWithCustomer[]);
    } catch (err) {
      console.error('Error loading executor profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleWriteMessage = async () => {
    if (!user) {
      navigate('/auth');
      return;
    }
    if (!executor) return;
    setStartingChat(true);
    try {
      const p1 = user.id < executor.id ? user.id : executor.id;
      const p2 = user.id < executor.id ? executor.id : user.id;

      const { data: existing } = await supabase
        .from('conversations')
        .select('id')
        .eq('participant_1_id', p1)
        .eq('participant_2_id', p2)
        .maybeSingle();

      if (existing) {
        navigate(`/messages/${existing.id}`);
        return;
      }

      const { data: created, error } = await supabase
        .from('conversations')
        .insert({ participant_1_id: p1, participant_2_id: p2 })
        .select('id')
        .single();

      if (error) throw error;
      navigate(`/messages/${created.id}`);
    } catch (err) {
      console.error('Error creating conversation:', err);
    } finally {
      setStartingChat(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070b14] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-sky-500/30 border-t-sky-400 rounded-full animate-spin" />
      </div>
    );
  }

  if (!executor) {
    return (
      <div className="min-h-screen bg-[#070b14] flex flex-col items-center justify-center gap-4">
        <p className="text-2xl font-bold text-white">Профіль не знайдено</p>
        <Link to="/executors" className="text-sky-400 hover:text-sky-300 font-medium transition-colors">
          До списку виконавців
        </Link>
      </div>
    );
  }

  const initials = executor.full_name.charAt(0).toUpperCase();
  const materials = executor.supported_materials ?? executor.materials ?? [];
  const printerModels = executor.printer_models ?? [];
  const isOwnProfile = user?.id === executor.id;

  return (
    <div className="min-h-screen bg-[#070b14]">
      <div
        className="relative flex items-end border-b border-sky-500/10 pt-32 pb-0"
        style={{
          backgroundImage: "url('https://images.pexels.com/photos/4439901/pexels-photo-4439901.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/45 to-[#070b14]" />
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-6 w-full">
          <Link
            to="/executors"
            className="inline-flex items-center gap-2 text-slate-300 hover:text-sky-300 text-sm font-medium transition-colors bg-black/40 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-white/15 mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            До виконавців
          </Link>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">

        <div className="tech-card rounded-2xl overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-sky-500 to-cyan-400" />
          <div className="p-8">
            <div className="flex flex-col sm:flex-row gap-6 items-start">
              <div className="relative flex-shrink-0">
                {executor.avatar_url ? (
                  <img
                    src={executor.avatar_url}
                    alt={executor.full_name}
                    className="w-24 h-24 rounded-2xl object-cover"
                  />
                ) : (
                  <div className="w-24 h-24 bg-gradient-to-br from-sky-500 to-cyan-400 rounded-2xl flex items-center justify-center text-white text-4xl font-bold shadow-[0_0_25px_rgba(0,0,0,0.4)]">
                    {initials}
                  </div>
                )}
                {executor.early_access && (
                  <div className="absolute -top-2 -right-2 w-6 h-6 bg-amber-400 rounded-full flex items-center justify-center shadow-md" title="Ранній учасник">
                    <Award className="w-3.5 h-3.5 text-amber-900" />
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-3 mb-2">
                  <h1 className="text-2xl sm:text-3xl font-bold text-white" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                    {executor.full_name}
                  </h1>
                  {executor.executor_level && (
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${levelBadgeStyle(executor.executor_level)}`}>
                      <Award className="w-3.5 h-3.5" />
                      {executor.executor_level}
                    </span>
                  )}
                  {executor.early_access && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border bg-amber-500/15 text-amber-400 border-amber-500/25">
                      Ранній учасник
                    </span>
                  )}
                </div>

                {executor.city && (
                  <div className="flex items-center gap-1.5 text-slate-500 mb-3">
                    <MapPin className="w-4 h-4 flex-shrink-0" />
                    <span className="text-sm">{executor.city}</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-4 mb-4">
                  <div className="flex items-center gap-2">
                    <StarRating rating={executor.rating ?? 0} size="lg" />
                    <span className="text-xl font-bold text-white" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                      {(executor.rating ?? 0).toFixed(1)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-500 text-sm">
                    <Package className="w-4 h-4" />
                    <span>{executor.completed_orders_count ?? 0} замовлень</span>
                  </div>
                  {executor.printer_count != null && executor.printer_count > 0 && (
                    <div className="flex items-center gap-1.5 text-slate-500 text-sm">
                      <Printer className="w-4 h-4" />
                      <span>{executor.printer_count} {executor.printer_count === 1 ? 'принтер' : executor.printer_count < 5 ? 'принтери' : 'принтерів'}</span>
                    </div>
                  )}
                </div>

                {executor.bio && (
                  <p className="text-slate-400 text-sm leading-relaxed">{executor.bio}</p>
                )}
              </div>

              {!isOwnProfile && (
                <div className="flex-shrink-0 w-full sm:w-auto">
                  <button
                    onClick={handleWriteMessage}
                    disabled={startingChat}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-gradient-to-r from-sky-500 to-cyan-500 text-white px-6 py-3.5 rounded-xl font-semibold hover:opacity-90 hover:scale-105 transition-all shadow-[0_0_20px_rgba(56,189,248,0.25)] disabled:opacity-60 disabled:cursor-not-allowed disabled:scale-100"
                  >
                    <MessageCircle className="w-5 h-5" />
                    {startingChat ? 'Відкриття...' : 'Написати повідомлення'}
                  </button>
                  <Link
                    to="/create-order"
                    className="mt-3 w-full btn-tech-outline py-3 rounded-xl font-semibold flex items-center justify-center gap-2 text-sm"
                  >
                    Створити замовлення
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 space-y-6 lg:order-1 order-2">

            <div className="tech-card rounded-2xl p-7">
              <h2 className="text-lg font-bold text-white mb-5" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Про виконавця</h2>

              {executor.bio ? (
                <p className="text-slate-400 leading-relaxed text-sm mb-6">{executor.bio}</p>
              ) : (
                <p className="text-slate-600 text-sm italic mb-6">Опис не заповнено</p>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-5 border-t border-sky-500/10">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 bg-emerald-500/10 rounded-xl flex items-center justify-center flex-shrink-0 border border-emerald-500/15">
                    <Package className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div>
                    <div className="text-xs text-slate-600 mb-0.5">Виконано</div>
                    <div className="text-sm font-semibold text-white">{executor.completed_orders_count ?? 0} зам.</div>
                  </div>
                </div>
                {executor.printer_count != null && executor.printer_count > 0 && (
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 bg-sky-500/10 rounded-xl flex items-center justify-center flex-shrink-0 border border-sky-500/15">
                      <Printer className="w-4 h-4 text-sky-400" />
                    </div>
                    <div>
                      <div className="text-xs text-slate-600 mb-0.5">Принтерів</div>
                      <div className="text-sm font-semibold text-white">{executor.printer_count}</div>
                    </div>
                  </div>
                )}
                {executor.max_print_size && (
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 bg-teal-500/10 rounded-xl flex items-center justify-center flex-shrink-0 border border-teal-500/15">
                      <Maximize2 className="w-4 h-4 text-teal-400" />
                    </div>
                    <div>
                      <div className="text-xs text-slate-600 mb-0.5">Макс. розмір</div>
                      <div className="text-sm font-semibold text-white">{executor.max_print_size}</div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="tech-card rounded-2xl p-7">
              <h2 className="text-lg font-bold text-white mb-5" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Обладнання та матеріали</h2>
              {materials.length > 0 && (
                <div className="mb-5">
                  <div className="text-xs font-semibold text-slate-600 uppercase tracking-widest mb-3">Підтримувані матеріали</div>
                  <div className="flex flex-wrap gap-2">
                    {materials.map((m) => (
                      <span key={m} className="bg-sky-500/10 text-sky-400 border border-sky-500/20 px-3 py-1.5 rounded-lg text-sm font-medium">
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {printerModels.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-slate-600 uppercase tracking-widest mb-3">Моделі принтерів</div>
                  <div className="space-y-2">
                    {printerModels.map((p) => (
                      <div key={p} className="flex items-center gap-2 text-sm text-slate-400">
                        <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                        {p}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {materials.length === 0 && printerModels.length === 0 && (
                <p className="text-slate-600 text-sm italic">Інформацію про обладнання не вказано</p>
              )}
            </div>

            {(executor.phone || executor.telegram) && (
              <div className="tech-card rounded-2xl p-7">
                <h2 className="text-lg font-bold text-white mb-5" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Контакти</h2>
                <div className="space-y-3">
                  {executor.phone && (
                    <a
                      href={`tel:${executor.phone}`}
                      className="flex items-center gap-3 p-3 rounded-xl bg-white/3 border border-sky-500/10 hover:border-sky-500/25 transition-colors group"
                    >
                      <div className="w-9 h-9 bg-sky-500/10 rounded-xl flex items-center justify-center flex-shrink-0 border border-sky-500/15">
                        <Phone className="w-4 h-4 text-sky-400" />
                      </div>
                      <div>
                        <div className="text-xs text-slate-600 mb-0.5">Телефон</div>
                        <div className="text-sm font-semibold text-white group-hover:text-sky-300 transition-colors">{executor.phone}</div>
                      </div>
                    </a>
                  )}
                  {executor.telegram && (
                    <a
                      href={`https://t.me/${executor.telegram.replace('@', '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 p-3 rounded-xl bg-white/3 border border-sky-500/10 hover:border-sky-500/25 transition-colors group"
                    >
                      <div className="w-9 h-9 bg-sky-500/10 rounded-xl flex items-center justify-center flex-shrink-0 border border-sky-500/15">
                        <Send className="w-4 h-4 text-sky-400" />
                      </div>
                      <div>
                        <div className="text-xs text-slate-600 mb-0.5">Telegram</div>
                        <div className="text-sm font-semibold text-white group-hover:text-sky-300 transition-colors">{executor.telegram}</div>
                      </div>
                    </a>
                  )}
                </div>
              </div>
            )}

            <div className="tech-card rounded-2xl p-7">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-white" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Відгуки</h2>
                <div className="flex items-center gap-2">
                  <StarRating rating={executor.rating ?? 0} />
                  <span className="text-sm font-bold text-white">{(executor.rating ?? 0).toFixed(1)}</span>
                  <span className="text-sm text-slate-600">({reviews.length})</span>
                </div>
              </div>
              {reviews.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Star className="w-5 h-5 text-slate-600" />
                  </div>
                  <p className="text-slate-500 text-sm">Ще немає відгуків</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {reviews.map((review) => (
                    <div key={review.id} className="border border-sky-500/10 bg-white/3 rounded-xl p-5 hover:border-sky-500/20 transition-colors">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-gradient-to-br from-slate-600 to-slate-700 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                            {review.customer?.full_name?.charAt(0) ?? '?'}
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-white">{review.customer?.full_name ?? 'Замовник'}</div>
                            {review.customer?.city && (
                              <div className="text-xs text-slate-600">{review.customer.city}</div>
                            )}
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <StarRating rating={review.rating} />
                          <span className="text-xs text-slate-600">
                            {new Date(review.created_at).toLocaleDateString('uk-UA')}
                          </span>
                        </div>
                      </div>
                      {review.comment && (
                        <p className="text-sm text-slate-400 leading-relaxed">{review.comment}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="lg:order-2 order-1 lg:sticky lg:top-24 space-y-5 self-start">
            <div className="tech-card rounded-2xl p-6">
              <h3 className="text-base font-bold text-white mb-4" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Статистика</h3>
              <div className="space-y-0 mb-6 divide-y divide-sky-500/8">
                {[
                  { label: 'Рейтинг', val: (executor.rating ?? 0).toFixed(1), icon: <Star className="w-4 h-4 text-amber-400 fill-current" /> },
                  { label: 'Виконано', val: `${executor.completed_orders_count ?? 0} зам.`, icon: <Package className="w-4 h-4 text-emerald-400" /> },
                  ...(executor.printer_count != null && executor.printer_count > 0 ? [{ label: 'Принтерів', val: String(executor.printer_count), icon: <Printer className="w-4 h-4 text-sky-400" /> }] : []),
                  ...(executor.max_print_size ? [{ label: 'Макс. розмір', val: executor.max_print_size, icon: <Maximize2 className="w-4 h-4 text-teal-400" /> }] : []),
                  ...(executor.executor_level ? [{ label: 'Рівень', val: executor.executor_level, icon: <Award className="w-4 h-4 text-amber-400" /> }] : []),
                ].map(({ label, val, icon }) => (
                  <div key={label} className="flex items-center justify-between text-sm py-2.5">
                    <span className="text-slate-500 flex items-center gap-1.5">{icon}{label}</span>
                    <span className="font-semibold text-white text-right">{val}</span>
                  </div>
                ))}
              </div>

              {!isOwnProfile && (
                <>
                  <button
                    onClick={handleWriteMessage}
                    disabled={startingChat}
                    className="w-full bg-gradient-to-r from-sky-500 to-cyan-500 text-white py-3.5 rounded-xl font-semibold hover:opacity-90 transition-all shadow-[0_0_20px_rgba(56,189,248,0.2)] flex items-center justify-center gap-2 hover:scale-105 disabled:opacity-60 disabled:cursor-not-allowed disabled:scale-100"
                  >
                    <MessageCircle className="w-5 h-5" />
                    {startingChat ? 'Відкриття...' : 'Написати повідомлення'}
                  </button>
                  <Link
                    to="/create-order"
                    className="mt-3 w-full btn-tech-outline py-3 rounded-xl font-semibold flex items-center justify-center gap-2 text-sm"
                  >
                    Створити замовлення
                  </Link>
                </>
              )}

              {isOwnProfile && (
                <Link
                  to="/profile?tab=executor"
                  className="w-full btn-tech-primary py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 text-sm"
                >
                  Редагувати профіль
                </Link>
              )}
            </div>

            <div className="tech-card rounded-2xl p-6">
              <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                <Users className="w-4 h-4 text-sky-400" />
                Інші виконавці
              </h3>
              <Link to="/executors" className="text-sky-400 hover:text-sky-300 text-sm font-medium transition-colors">
                Переглянути всіх →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
