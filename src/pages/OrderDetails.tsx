import { useParams, useNavigate, Link } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import { MapPin, Calendar, Package, Star, ArrowLeft, Download, Pencil, MessageCircle, Send, Check, CheckCheck, Eye, Zap, X, AlertTriangle, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { Order, Proposal, Profile, Message } from '../types/database';

type ProposalWithProfile = Proposal & { executor: Profile };
type Tab = 'details' | 'proposals' | 'chat';

function formatTime(ts: string) {
  const d = new Date(ts);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return d.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });
  if (diffDays === 1) return 'Вчора';
  return d.toLocaleDateString('uk-UA', { day: '2-digit', month: '2-digit' });
}

export default function OrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [proposals, setProposals] = useState<ProposalWithProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [takingOrder, setTakingOrder] = useState(false);
  const [showTakeModal, setShowTakeModal] = useState(false);
  const [takeSuccess, setTakeSuccess] = useState(false);
  const [showReleaseModal, setShowReleaseModal] = useState(false);
  const [releasingOrder, setReleasingOrder] = useState(false);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [completingOrder, setCompletingOrder] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('details');

  const [proposalData, setProposalData] = useState({
    price: '',
    delivery_days: '',
    comment: '',
  });

  const [messages, setMessages] = useState<Message[]>([]);
  const [chatText, setChatText] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const loadedMsgCount = useRef(0);

  useEffect(() => {
    if (id) {
      loadOrderAndProposals();
      supabase.rpc('increment_order_views', { order_id: id });
    }
  }, [id]);

  useEffect(() => {
    if (activeTab === 'chat' && id) loadMessages();
  }, [activeTab, id]);

  useEffect(() => {
    if (!id) return;
    const channel = supabase
      .channel(`order_chat_${id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `order_id=eq.${id}` },
        (payload) => {
          setMessages((prev) => [...prev, payload.new as Message]);
        }
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [id]);

  useEffect(() => {
    if (loadingMsgs) return;
    if (loadedMsgCount.current === 0) {
      loadedMsgCount.current = messages.length;
      return;
    }
    if (messages.length > loadedMsgCount.current) {
      loadedMsgCount.current = messages.length;
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loadingMsgs]);

  const loadOrderAndProposals = async () => {
    try {
      const { data: orderData, error: orderError } = await supabase
        .from('orders').select('*').eq('id', id).single();
      if (orderError) throw orderError;
      setOrder(orderData);

      const { data: proposalsData, error: proposalsError } = await supabase
        .from('proposals').select('*, executor:profiles(*)')
        .eq('order_id', id).order('created_at', { ascending: false });
      if (proposalsError) throw proposalsError;
      setProposals(proposalsData as ProposalWithProfile[]);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async () => {
    if (!id) return;
    setLoadingMsgs(true);
    try {
      const { data } = await supabase
        .from('messages')
        .select('*')
        .eq('order_id', id)
        .order('created_at', { ascending: true });
      setMessages(data ?? []);
    } finally {
      setLoadingMsgs(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatText.trim() || !user || !id || sendingMsg) return;
    setSendingMsg(true);
    const txt = chatText.trim();
    setChatText('');
    try {
      await supabase.from('messages').insert({
        order_id: id,
        sender_id: user.id,
        text: txt,
      });
    } finally {
      setSendingMsg(false);
    }
  };

  const handleReleaseOrder = async () => {
    if (!user || !id) return;
    setReleasingOrder(true);
    try {
      const { error } = await supabase.rpc('release_order', { p_order_id: id });
      if (error) throw error;
      setShowReleaseModal(false);
      await loadOrderAndProposals();
    } catch (error: any) {
      setShowReleaseModal(false);
      alert('Помилка: ' + (error.message || 'Не вдалося відмовитись від замовлення'));
    } finally {
      setReleasingOrder(false);
    }
  };

  const handleCompleteOrder = async () => {
    if (!user || !id) return;
    setCompletingOrder(true);
    try {
      const { error } = await supabase.rpc('complete_order', { p_order_id: id });
      if (error) throw error;
      setShowCompleteModal(false);
      await loadOrderAndProposals();
      navigate('/completed-orders');
    } catch (error: any) {
      setShowCompleteModal(false);
      alert('Помилка: ' + (error.message || 'Не вдалося завершити замовлення'));
    } finally {
      setCompletingOrder(false);
    }
  };

  const handleTakeOrder = async () => {
    if (!user || !id) return;
    setTakingOrder(true);
    try {
      const { data: convId, error } = await supabase.rpc('take_order', { p_order_id: id });
      if (error) throw error;
      setShowTakeModal(false);
      setTakeSuccess(true);
      await loadOrderAndProposals();
      setTimeout(() => {
        navigate(`/messages/${convId}`);
      }, 1200);
    } catch (error: any) {
      setShowTakeModal(false);
      alert('Помилка: ' + (error.message || 'Не вдалося взяти замовлення'));
    } finally {
      setTakingOrder(false);
    }
  };

  const inputCls = "w-full px-4 py-3 bg-white/5 border border-sky-500/20 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-sky-500/50 focus:ring-1 focus:ring-sky-500/30 transition-all text-sm";
  const labelCls = "block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2";

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070b14] py-8">
        <div className="max-w-4xl mx-auto px-4 text-center py-24">
          <div className="w-8 h-8 border-2 border-sky-500/30 border-t-sky-400 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-500">Завантаження...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-[#070b14] py-8">
        <div className="max-w-4xl mx-auto px-4 text-center py-24">
          <p className="text-slate-400 text-lg">Замовлення не знайдено</p>
        </div>
      </div>
    );
  }

  const handleSubmitProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isExecutor) {
      alert('Тільки виконавці можуть залишати пропозиції');
      return;
    }
    setSubmitting(true);
    try {
      const { error } = await supabase.from('proposals').insert({
        order_id: id!,
        executor_id: user.id,
        price: Number(proposalData.price),
        delivery_days: Number(proposalData.delivery_days),
        comment: proposalData.comment,
      });
      if (error) throw error;
      setProposalData({ price: '', delivery_days: '', comment: '' });
      await loadOrderAndProposals();
      alert('Пропозицію успішно надіслано!');
    } catch (error: any) {
      console.error('Error submitting proposal:', error);
      alert('Помилка: ' + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSelectExecutor = async (executorId: string) => {
    if (!user || order?.customer_id !== user.id) {
      alert('Тільки власник замовлення може обирати виконавця');
      return;
    }
    try {
      const { error } = await supabase.from('orders')
        .update({ selected_executor_id: executorId, status: 'in_progress' })
        .eq('id', id);
      if (error) throw error;
      await loadOrderAndProposals();
      alert('Виконавця обрано!');
    } catch (error: any) {
      console.error('Error selecting executor:', error);
      alert('Помилка: ' + error.message);
    }
  };

  const isExecutor = profile?.user_type === 'executor' ||
    (profile?.user_type === 'both' && profile?.active_role === 'executor');
  const isOwner = user?.id === order.customer_id;
  const canTakeOrder = isExecutor && !isOwner && order.status === 'open';
  const canChat = user && (isOwner || isExecutor);
  const isSelectedExecutor = user?.id === order.selected_executor_id;
  const alreadyProposed = proposals.some((p) => p.executor_id === user?.id);

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'details', label: 'Деталі', icon: <Package className="w-4 h-4" /> },
    { id: 'proposals', label: `Пропозиції (${proposals.length})`, icon: <Star className="w-4 h-4" /> },
    ...(canChat ? [{ id: 'chat' as Tab, label: 'Чат', icon: <MessageCircle className="w-4 h-4" /> }] : []),
  ];

  return (
    <div className="min-h-screen bg-[#070b14] py-8">
      {showTakeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => !takingOrder && setShowTakeModal(false)} />
          <div className="relative tech-card rounded-2xl p-6 sm:p-8 max-w-md w-full shadow-[0_0_60px_rgba(0,0,0,0.6)]">
            <button
              onClick={() => setShowTakeModal(false)}
              disabled={takingOrder}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center text-slate-500 hover:text-white hover:bg-white/10 rounded-lg transition-all disabled:opacity-40"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-4 mb-5">
              <div className="w-12 h-12 bg-emerald-500/15 border border-emerald-500/25 rounded-2xl flex items-center justify-center flex-shrink-0">
                <Zap className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                  Взяти замовлення
                </h3>
                <p className="text-slate-500 text-sm mt-0.5">Підтвердіть дію</p>
              </div>
            </div>
            <div className="bg-amber-500/8 border border-amber-500/20 rounded-xl p-4 mb-6 flex items-start gap-3">
              <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
              <p className="text-amber-400/90 text-sm leading-relaxed">
                Після підтвердження замовлення стане <strong className="text-amber-400">недоступним для інших виконавців</strong>. Ви одразу зможете зв'язатися із замовником у чаті.
              </p>
            </div>
            <div className="p-4 bg-white/3 border border-sky-500/10 rounded-xl mb-6">
              <div className="text-xs text-slate-500 mb-1">Замовлення</div>
              <div className="font-semibold text-white text-sm">{order?.title}</div>
              <div className="flex items-center gap-4 mt-2">
                <span className="text-sky-400 font-bold text-lg">{order?.budget} грн</span>
                <span className="text-slate-500 text-xs flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {order?.city}
                </span>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowTakeModal(false)}
                disabled={takingOrder}
                className="flex-1 px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-sky-500/10 text-slate-400 hover:text-white text-sm font-medium transition-all disabled:opacity-40"
              >
                Скасувати
              </button>
              <button
                onClick={handleTakeOrder}
                disabled={takingOrder}
                className="flex-1 px-4 py-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/35 hover:border-emerald-500/55 text-emerald-400 hover:text-emerald-300 text-sm font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {takingOrder ? (
                  <>
                    <div className="w-4 h-4 border-2 border-emerald-400/30 border-t-emerald-400 rounded-full animate-spin" />
                    Обробка...
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    Взяти замовлення
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {showReleaseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => !releasingOrder && setShowReleaseModal(false)} />
          <div className="relative tech-card rounded-2xl p-6 sm:p-8 max-w-md w-full shadow-[0_0_60px_rgba(0,0,0,0.6)]">
            <button
              onClick={() => setShowReleaseModal(false)}
              disabled={releasingOrder}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center text-slate-500 hover:text-white hover:bg-white/10 rounded-lg transition-all disabled:opacity-40"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-4 mb-5">
              <div className="w-12 h-12 bg-red-500/15 border border-red-500/25 rounded-2xl flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-6 h-6 text-red-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                  Відмовитись від замовлення
                </h3>
                <p className="text-slate-500 text-sm mt-0.5">Підтвердіть відмову</p>
              </div>
            </div>
            <div className="bg-red-500/8 border border-red-500/20 rounded-xl p-4 mb-6 flex items-start gap-3">
              <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-red-400/90 text-sm leading-relaxed">
                Після відмови замовлення знову стане <strong className="text-red-400">доступним для інших виконавців</strong>. Цю дію не можна скасувати.
              </p>
            </div>
            <div className="p-4 bg-white/3 border border-sky-500/10 rounded-xl mb-6">
              <div className="text-xs text-slate-500 mb-1">Замовлення</div>
              <div className="font-semibold text-white text-sm">{order?.title}</div>
              <div className="flex items-center gap-4 mt-2">
                <span className="text-sky-400 font-bold text-lg">{order?.budget} грн</span>
                <span className="text-slate-500 text-xs flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {order?.city}
                </span>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowReleaseModal(false)}
                disabled={releasingOrder}
                className="flex-1 px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-sky-500/10 text-slate-400 hover:text-white text-sm font-medium transition-all disabled:opacity-40"
              >
                Скасувати
              </button>
              <button
                onClick={handleReleaseOrder}
                disabled={releasingOrder}
                className="flex-1 px-4 py-3 rounded-xl bg-red-500/20 hover:bg-red-500/30 border border-red-500/35 hover:border-red-500/55 text-red-400 hover:text-red-300 text-sm font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {releasingOrder ? (
                  <>
                    <div className="w-4 h-4 border-2 border-red-400/30 border-t-red-400 rounded-full animate-spin" />
                    Обробка...
                  </>
                ) : (
                  <>
                    <X className="w-4 h-4" />
                    Відмовитись
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {showCompleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => !completingOrder && setShowCompleteModal(false)} />
          <div className="relative tech-card rounded-2xl p-6 sm:p-8 max-w-md w-full shadow-[0_0_60px_rgba(0,0,0,0.6)]">
            <button
              onClick={() => setShowCompleteModal(false)}
              disabled={completingOrder}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center text-slate-500 hover:text-white hover:bg-white/10 rounded-lg transition-all disabled:opacity-40"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-4 mb-5">
              <div className="w-12 h-12 bg-emerald-500/15 border border-emerald-500/25 rounded-2xl flex items-center justify-center flex-shrink-0">
                <CheckCircle className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                  Позначити як виконане
                </h3>
                <p className="text-slate-500 text-sm mt-0.5">Підтвердіть завершення</p>
              </div>
            </div>
            <div className="bg-emerald-500/8 border border-emerald-500/20 rounded-xl p-4 mb-6 flex items-start gap-3">
              <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
              <p className="text-emerald-400/90 text-sm leading-relaxed">
                Замовлення отримає статус <strong className="text-emerald-400">"Виконано"</strong> і збережеться у вашому архіві виконаних замовлень.
              </p>
            </div>
            <div className="p-4 bg-white/3 border border-sky-500/10 rounded-xl mb-6">
              <div className="text-xs text-slate-500 mb-1">Замовлення</div>
              <div className="font-semibold text-white text-sm">{order?.title}</div>
              <div className="flex items-center gap-4 mt-2">
                <span className="text-sky-400 font-bold text-lg">{order?.budget} грн</span>
                <span className="text-slate-500 text-xs flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {order?.city}
                </span>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowCompleteModal(false)}
                disabled={completingOrder}
                className="flex-1 px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-sky-500/10 text-slate-400 hover:text-white text-sm font-medium transition-all disabled:opacity-40"
              >
                Скасувати
              </button>
              <button
                onClick={handleCompleteOrder}
                disabled={completingOrder}
                className="flex-1 px-4 py-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/35 hover:border-emerald-500/55 text-emerald-400 hover:text-emerald-300 text-sm font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {completingOrder ? (
                  <>
                    <div className="w-4 h-4 border-2 border-emerald-400/30 border-t-emerald-400 rounded-full animate-spin" />
                    Обробка...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    Виконано
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {takeSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 pointer-events-none">
          <div className="bg-emerald-500/20 border border-emerald-500/40 rounded-2xl px-8 py-5 flex items-center gap-3 shadow-[0_0_40px_rgba(16,185,129,0.25)] backdrop-blur-sm">
            <div className="w-8 h-8 bg-emerald-500/30 rounded-full flex items-center justify-center">
              <Check className="w-5 h-5 text-emerald-400" />
            </div>
            <span className="text-emerald-300 font-semibold">Замовлення взято! Переходимо до чату...</span>
          </div>
        </div>
      )}

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-slate-500 hover:text-sky-300 text-sm font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Назад
          </button>
          {isOwner && order.status === 'open' && (
            <Link
              to={`/orders/${order.id}/edit`}
              className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/20 hover:border-sky-500/40 text-sky-400 hover:text-sky-300 text-sm font-medium transition-all"
            >
              <Pencil className="w-4 h-4" />
              <span className="hidden sm:inline">Редагувати замовлення</span>
              <span className="sm:hidden">Редагувати</span>
            </Link>
          )}
        </div>

        <div className="tech-card rounded-2xl overflow-hidden mb-6">
          <div className="px-4 sm:px-7 pt-5 sm:pt-7 pb-5 border-b border-sky-500/10">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                  {order.title}
                </h1>
                <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500">
                  <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{order.city}</span>
                  <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{new Date(order.deadline).toLocaleDateString('uk-UA')}</span>
                  <span className="flex items-center gap-1"><Package className="w-3.5 h-3.5" />{order.material}</span>
                  <span className="flex items-center gap-1 text-slate-600"><Eye className="w-3.5 h-3.5" />{order.views_count ?? 0} переглядів</span>
                </div>
              </div>

              {canTakeOrder && (
                <button
                  onClick={() => setShowTakeModal(true)}
                  className="flex-shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 hover:border-emerald-500/50 text-emerald-400 hover:text-emerald-300 text-sm font-semibold transition-all shadow-[0_0_15px_rgba(16,185,129,0.1)] hover:shadow-[0_0_20px_rgba(16,185,129,0.2)]"
                >
                  <Zap className="w-4 h-4" />
                  Взяти замовлення
                </button>
              )}

              {isExecutor && !isOwner && order.status === 'in_progress' && isSelectedExecutor && (
                <div className="flex flex-col sm:flex-row gap-2 flex-shrink-0">
                  <Link
                    to="/messages"
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-sky-400 text-sm font-semibold transition-all"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Зв'язатися із замовником
                  </Link>
                  <button
                    onClick={() => setShowCompleteModal(true)}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/25 hover:border-emerald-500/45 text-emerald-400 hover:text-emerald-300 text-sm font-semibold transition-all"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Виконано
                  </button>
                  <button
                    onClick={() => setShowReleaseModal(true)}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 hover:border-red-500/45 text-red-400 hover:text-red-300 text-sm font-semibold transition-all"
                  >
                    <X className="w-4 h-4" />
                    Відмовитись
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex border-b border-sky-500/10 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-3.5 text-sm font-medium transition-all border-b-2 whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'text-sky-400 border-sky-500 bg-sky-500/5'
                    : 'text-slate-500 border-transparent hover:text-slate-300 hover:bg-white/3'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'details' && (
            <div className="p-4 sm:p-7">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                {[
                  { icon: Package, label: 'Матеріал', value: order.material },
                  { icon: MapPin, label: 'Місто', value: order.city },
                  { icon: Calendar, label: 'Дедлайн', value: new Date(order.deadline).toLocaleDateString('uk-UA') },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-sky-500/10 border border-sky-500/15 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Icon className="w-4 h-4 text-sky-400" />
                    </div>
                    <div>
                      <div className="text-xs text-slate-600 mb-0.5">{label}</div>
                      <div className="font-semibold text-white text-sm">{value}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-5 bg-white/3 border border-sky-500/10 rounded-xl mb-6">
                {[
                  { label: 'Колір', value: order.color },
                  { label: 'Кількість', value: `${order.quantity} шт` },
                  {
                    label: 'Доставка',
                    value: order.delivery_type === 'delivery' ? 'Доставка' : order.delivery_type === 'pickup' ? 'Самовивіз' : 'Обидва варіанти'
                  },
                  { label: 'Бюджет', value: null },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <div className="text-xs text-slate-600 mb-1">{label}</div>
                    {label === 'Бюджет' ? (
                      <div className="text-2xl font-bold text-sky-400" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                        {order.budget} грн
                      </div>
                    ) : (
                      <div className="font-semibold text-white text-sm">{value}</div>
                    )}
                  </div>
                ))}
              </div>

              <div className="mb-6">
                <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Опис</h2>
                <p className="text-slate-300 whitespace-pre-line text-sm leading-relaxed">{order.description}</p>
              </div>

              {order.files && order.files.length > 0 && (
                <div>
                  <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Файли</h2>
                  <div className="flex flex-wrap gap-2">
                    {order.files.map((file, index) => (
                      <a
                        key={index}
                        href={file}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 bg-sky-500/10 border border-sky-500/20 px-4 py-2 rounded-xl hover:bg-sky-500/20 hover:border-sky-500/40 transition-all text-sm text-sky-400"
                      >
                        <Download className="w-4 h-4" />
                        Файл {index + 1}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {canTakeOrder && (
                <div className="mt-8 rounded-2xl overflow-hidden border border-emerald-500/20">
                  <div className="h-0.5 bg-gradient-to-r from-emerald-500 to-teal-400" />
                  <div className="p-5 bg-emerald-500/5">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                      <div className="flex items-center gap-3 flex-1">
                        <div className="w-10 h-10 bg-emerald-500/15 border border-emerald-500/25 rounded-xl flex items-center justify-center flex-shrink-0">
                          <Zap className="w-5 h-5 text-emerald-400" />
                        </div>
                        <div>
                          <div className="font-semibold text-white text-sm">Взяти замовлення напряму</div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {alreadyProposed
                              ? 'Ви вже надіслали пропозицію — або можете взяти одразу'
                              : 'Замовлення стане вашим, можна одразу написати замовнику'}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => setShowTakeModal(true)}
                        className="w-full sm:w-auto flex-shrink-0 flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/35 hover:border-emerald-500/55 text-emerald-400 hover:text-emerald-300 text-sm font-bold transition-all shadow-[0_0_15px_rgba(16,185,129,0.1)] hover:shadow-[0_0_20px_rgba(16,185,129,0.2)]"
                      >
                        <Zap className="w-4 h-4" />
                        Взяти замовлення
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {isExecutor && !isOwner && order.status === 'in_progress' && isSelectedExecutor && (
                <div className="mt-8 space-y-4">
                  <div className="rounded-2xl overflow-hidden border border-emerald-500/20">
                    <div className="h-0.5 bg-gradient-to-r from-emerald-500 to-teal-400" />
                    <div className="p-5 bg-emerald-500/5">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                        <div className="flex items-center gap-3 flex-1">
                          <div className="w-10 h-10 bg-emerald-500/15 border border-emerald-500/25 rounded-xl flex items-center justify-center flex-shrink-0">
                            <CheckCircle className="w-5 h-5 text-emerald-400" />
                          </div>
                          <div>
                            <div className="font-semibold text-white text-sm">Замовлення виконано?</div>
                            <div className="text-xs text-slate-500 mt-0.5">
                              Натисніть кнопку — замовлення збережеться у вашому архіві виконаних
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => setShowCompleteModal(true)}
                          className="w-full sm:w-auto flex-shrink-0 flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/35 hover:border-emerald-500/55 text-emerald-400 hover:text-emerald-300 text-sm font-bold transition-all"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Позначити виконаним
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="rounded-2xl overflow-hidden border border-red-500/20">
                    <div className="h-0.5 bg-gradient-to-r from-red-500 to-orange-500" />
                    <div className="p-5 bg-red-500/5">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                        <div className="flex items-center gap-3 flex-1">
                          <div className="w-10 h-10 bg-red-500/15 border border-red-500/25 rounded-xl flex items-center justify-center flex-shrink-0">
                            <AlertTriangle className="w-5 h-5 text-red-400" />
                          </div>
                          <div>
                            <div className="font-semibold text-white text-sm">Ви є виконавцем цього замовлення</div>
                            <div className="text-xs text-slate-500 mt-0.5">
                              Якщо ви не можете виконати — відмовтесь, щоб замовлення стало доступним знову
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => setShowReleaseModal(true)}
                          className="w-full sm:w-auto flex-shrink-0 flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 hover:border-red-500/50 text-red-400 hover:text-red-300 text-sm font-bold transition-all"
                        >
                          <X className="w-4 h-4" />
                          Відмовитись від замовлення
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'proposals' && (
            <div className="p-4 sm:p-7">
              {proposals.length === 0 ? (
                <p className="text-slate-500 text-center py-10">Поки що немає пропозицій</p>
              ) : (
                <div className="space-y-4">
                  {proposals.map((proposal) => (
                    <div
                      key={proposal.id}
                      className="border border-sky-500/15 bg-white/3 rounded-xl p-5 hover:border-sky-500/30 transition-colors"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          {proposal.executor.avatar_url ? (
                            <img src={proposal.executor.avatar_url} alt={proposal.executor.full_name} className="w-12 h-12 rounded-xl object-cover" />
                          ) : (
                            <div className="w-12 h-12 bg-gradient-to-br from-sky-500 to-cyan-400 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-[0_0_12px_rgba(56,189,248,0.2)] flex-shrink-0">
                              {proposal.executor.full_name.charAt(0)}
                            </div>
                          )}
                          <div>
                            <Link to={`/performer/${proposal.executor.id}`} className="font-semibold text-white hover:text-sky-300 transition-colors">
                              {proposal.executor.full_name}
                            </Link>
                            <div className="flex items-center gap-2 text-sm text-slate-500 mt-0.5">
                              <Star className="w-3.5 h-3.5 text-amber-400 fill-current" />
                              <span>{proposal.executor.rating.toFixed(1)}</span>
                              {proposal.executor.city && (
                                <>
                                  <span>·</span>
                                  <MapPin className="w-3.5 h-3.5" />
                                  <span>{proposal.executor.city}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-sky-400" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                            {proposal.price} грн
                          </div>
                          <div className="text-xs text-slate-500">{proposal.delivery_days} днів</div>
                        </div>
                      </div>
                      <p className="text-slate-400 text-sm leading-relaxed">{proposal.comment}</p>
                      {isOwner && order.status === 'open' && (
                        <button
                          onClick={() => handleSelectExecutor(proposal.executor_id)}
                          className="mt-4 btn-tech-primary px-5 py-2.5 rounded-xl text-sm"
                        >
                          Обрати виконавця
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {isExecutor && order.status === 'open' && (
                <div className="mt-8 pt-8 border-t border-sky-500/10">
                  <h2 className="text-xl font-bold text-white mb-6" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                    Залишити пропозицію
                  </h2>
                  <form onSubmit={handleSubmitProposal} className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                        <label className={labelCls}>Ваша ціна (грн) *</label>
                        <input
                          type="number"
                          value={proposalData.price}
                          onChange={(e) => setProposalData({ ...proposalData, price: e.target.value })}
                          required
                          className={inputCls}
                          placeholder="300"
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Термін виконання (днів) *</label>
                        <input
                          type="number"
                          value={proposalData.delivery_days}
                          onChange={(e) => setProposalData({ ...proposalData, delivery_days: e.target.value })}
                          required
                          className={inputCls}
                          placeholder="3"
                        />
                      </div>
                    </div>
                    <div>
                      <label className={labelCls}>Коментар *</label>
                      <textarea
                        value={proposalData.comment}
                        onChange={(e) => setProposalData({ ...proposalData, comment: e.target.value })}
                        required
                        rows={4}
                        className={inputCls}
                        placeholder="Розкажіть про свій досвід та можливості..."
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full btn-tech-primary py-4 rounded-xl text-base"
                    >
                      {submitting ? 'Надсилання...' : 'Надіслати пропозицію'}
                    </button>
                  </form>
                </div>
              )}

              {!profile && order.status === 'open' && (
                <div className="mt-6 text-center py-6 border border-sky-500/15 rounded-xl">
                  <p className="text-slate-400 mb-4 text-sm">Увійдіть як виконавець, щоб залишити пропозицію</p>
                  <button
                    onClick={() => navigate('/auth')}
                    className="btn-tech-primary px-8 py-2.5 rounded-xl text-sm"
                  >
                    Увійти
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'chat' && (
            <div className="flex flex-col" style={{ minHeight: 320, maxHeight: 520, height: '60vh' }}>
              <div className="flex-1 overflow-y-auto p-5 space-y-3">
                {loadingMsgs ? (
                  <div className="flex justify-center py-8">
                    <div className="w-6 h-6 border-2 border-sky-500/30 border-t-sky-400 rounded-full animate-spin" />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center py-8">
                    <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center mb-3">
                      <MessageCircle className="w-6 h-6 text-slate-600" />
                    </div>
                    <p className="text-slate-500 text-sm">Поки що немає повідомлень</p>
                    <p className="text-slate-600 text-xs mt-1">Напишіть перше повідомлення у цьому замовленні</p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isMine = msg.sender_id === user?.id;
                    return (
                      <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-xs sm:max-w-md ${isMine ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                          <div
                            className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                              isMine
                                ? 'bg-gradient-to-br from-sky-500 to-cyan-500 text-white rounded-br-sm'
                                : 'bg-white/8 border border-sky-500/15 text-slate-200 rounded-bl-sm'
                            }`}
                          >
                            {msg.text}
                          </div>
                          <div className={`flex items-center gap-1 text-xs text-slate-600 ${isMine ? 'flex-row-reverse' : ''}`}>
                            <span>{formatTime(msg.created_at)}</span>
                            {isMine && (
                              msg.is_read
                                ? <CheckCheck className="w-3 h-3 text-sky-400" />
                                : <Check className="w-3 h-3" />
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              <form onSubmit={handleSendMessage} className="p-4 border-t border-sky-500/15 flex gap-3 items-end">
                <div className="flex-1">
                  <textarea
                    value={chatText}
                    onChange={(e) => setChatText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage(e);
                      }
                    }}
                    placeholder="Написати повідомлення у замовленні..."
                    rows={1}
                    className="w-full px-4 py-2.5 bg-white/5 border border-sky-500/20 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-sky-500/50 focus:ring-1 focus:ring-sky-500/30 text-sm resize-none transition-all"
                    style={{ maxHeight: 100 }}
                  />
                </div>
                <button
                  type="submit"
                  disabled={!chatText.trim() || sendingMsg}
                  className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-sky-500 to-cyan-500 text-white rounded-xl flex items-center justify-center hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(56,189,248,0.2)]"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
