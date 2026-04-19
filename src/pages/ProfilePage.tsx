import { useState, useRef, useEffect, useCallback } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Camera, Save, MapPin, Phone, MessageCircle, User, FileText,
  Printer, Layers, Maximize2, Package, Pencil, Trash2, ArrowUp,
  Clock, ChevronRight, Star, Settings, RefreshCw,
  ShoppingBag, Wrench, CheckCircle, Award, Zap, Inbox, Send, Check, CheckCheck,
  AlertTriangle, Palette, Plus, X, DollarSign, Briefcase, Monitor,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase, supabaseRaw } from '../lib/supabase';
import { Order, Profile, Conversation, Message } from '../types/database';

type ConvWithParticipant = Conversation & {
  other: Profile | null;
  lastMessage?: Message;
  unreadCount: number;
};

function formatMsgTime(ts: string) {
  const d = new Date(ts);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return d.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });
  if (diffDays === 1) return 'Вчора';
  if (diffDays < 7) return d.toLocaleDateString('uk-UA', { weekday: 'short' });
  return d.toLocaleDateString('uk-UA', { day: '2-digit', month: '2-digit' });
}

const CITIES = [
  'Київ', 'Харків', 'Одеса', 'Дніпро', 'Львів', 'Запоріжжя',
  'Вінниця', 'Кривий Ріг', 'Миколаїв', 'Херсон', 'Полтава',
  'Чернігів', 'Черкаси', 'Суми', 'Житомир', 'Хмельницький',
  'Рівне', 'Івано-Франківськ', 'Луцьк', 'Ужгород', 'Тернопіль',
  'Чернівці', 'Кропивницький', 'Маріуполь', 'Інше',
];

const MATERIALS = ['PLA', 'ABS', 'PETG', 'TPU', 'Nylon', 'ASA', 'HIPS', 'Resin', 'Carbon Fiber', 'Wood PLA'];

type Tab = 'overview' | 'personal' | 'executor' | 'designer' | 'orders';

const statusColors: Record<string, string> = {
  open: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25',
  in_progress: 'bg-sky-500/15 text-sky-400 border border-sky-500/25',
  completed: 'bg-slate-500/15 text-slate-400 border border-slate-500/30',
  cancelled: 'bg-red-500/15 text-red-400 border border-red-500/25',
};

const statusLabels: Record<string, string> = {
  open: 'Відкрите',
  in_progress: 'В роботі',
  completed: 'Завершено',
  cancelled: 'Скасовано',
};

function ConfirmModal({ message, onConfirm, onCancel }: { message: string; onConfirm: () => void; onCancel: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative tech-card rounded-2xl p-6 max-w-sm w-full">
        <div className="flex items-start gap-4 mb-6">
          <div className="w-10 h-10 rounded-xl bg-red-500/15 border border-red-500/25 flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="w-5 h-5 text-red-400" />
          </div>
          <p className="text-slate-300 text-sm leading-relaxed pt-1.5">{message}</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={onConfirm}
            className="flex-1 px-4 py-2.5 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/25 hover:border-red-500/40 text-red-400 text-sm font-semibold transition-all"
          >
            Видалити
          </button>
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-sky-500/10 text-slate-400 hover:text-white text-sm font-medium transition-all"
          >
            Скасувати
          </button>
        </div>
      </div>
    </div>
  );
}

type AppRole = 'customer' | 'executor' | 'designer';

function RoleSwitcher({ compact = false }: { compact?: boolean }) {
  const { profile, switchRole, getAvailableRoles, updateProfile } = useAuth();
  const [switching, setSwitching] = useState(false);
  const [connecting, setConnecting] = useState<AppRole | null>(null);

  if (!profile || profile.user_type === 'admin') return null;

  const availableRoles = getAvailableRoles();
  const activeRole = profile.active_role;
  const hasCustomer = availableRoles.includes('customer');
  const hasExecutor = availableRoles.includes('executor');
  const hasDesigner = availableRoles.includes('designer');

  const handleSwitch = async (role: AppRole) => {
    if (switching || activeRole === role) return;
    setSwitching(true);
    try {
      await switchRole(role);
    } catch (err) {
      console.error(err);
      alert((err as Error).message || 'Не вдалося перемкнути роль');
    } finally {
      setSwitching(false);
    }
  };

  const handleConnectRole = async (role: AppRole) => {
    if (connecting) return;
    setConnecting(role);
    try {
      const nextRoles = Array.from(new Set([...availableRoles, role])) as AppRole[];

      await updateProfile({
        available_roles: nextRoles,
        active_role: profile.active_role ?? role,
        user_type:
          nextRoles.includes('customer') && nextRoles.includes('executor') && !nextRoles.includes('designer')
            ? 'both'
            : profile.user_type,
      });

      if (!profile.active_role) {
        await switchRole(role);
      }
    } catch (err) {
      console.error(err);
      alert((err as Error).message || 'Не вдалося підключити роль');
    } finally {
      setConnecting(null);
    }
  };

  const roleCards: {
    role: AppRole;
    title: string;
    subtitle: string;
    activeColor: string;
    borderColor: string;
    icon: React.ReactNode;
    connected: boolean;
  }[] = [
    {
      role: 'customer',
      title: 'Замовник',
      subtitle: 'Розміщую замовлення',
      activeColor: 'bg-sky-500/15 text-sky-300',
      borderColor: 'border-sky-500/25',
      icon: <ShoppingBag className="w-4 h-4" />,
      connected: hasCustomer,
    },
    {
      role: 'executor',
      title: 'Виконавець',
      subtitle: 'Виконую замовлення',
      activeColor: 'bg-teal-500/15 text-teal-300',
      borderColor: 'border-teal-500/25',
      icon: <Wrench className="w-4 h-4" />,
      connected: hasExecutor,
    },
    {
      role: 'designer',
      title: 'Дизайнер',
      subtitle: 'Створюю 3D-моделі',
      activeColor: 'bg-fuchsia-500/15 text-fuchsia-300',
      borderColor: 'border-fuchsia-500/25',
      icon: <Palette className="w-4 h-4" />,
      connected: hasDesigner,
    },
  ];

  if (compact) {
    return (
      <div className="tech-card rounded-2xl overflow-hidden">
        <div className="h-0.5 bg-gradient-to-r from-sky-500 via-cyan-400 to-fuchsia-400" />
        <div className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <RefreshCw className="w-3.5 h-3.5 text-sky-400" />
            <span className="text-xs font-bold text-white">Мої ролі</span>
          </div>

          <div className="space-y-2">
            {roleCards.map((item) =>
              item.connected ? (
                <button
                  key={item.role}
                  onClick={() => handleSwitch(item.role)}
                  disabled={switching}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl border transition-all ${
                    activeRole === item.role
                      ? `${item.activeColor} ${item.borderColor}`
                      : 'bg-white/3 border-sky-500/10 text-slate-400 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2 text-xs font-semibold">
                    {item.icon}
                    {item.title}
                  </span>
                  {activeRole === item.role ? (
                    <CheckCircle className="w-3.5 h-3.5" />
                  ) : (
                    <span className="text-[11px] text-slate-500">Активувати</span>
                  )}
                </button>
              ) : (
                <button
                  key={item.role}
                  onClick={() => handleConnectRole(item.role)}
                  disabled={!!connecting}
                  className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl border border-dashed border-slate-600 bg-white/3 text-slate-400 hover:text-white hover:border-slate-400 transition-all"
                >
                  <span className="flex items-center gap-2 text-xs font-semibold">
                    {item.icon}
                    Підключити: {item.title}
                  </span>
                  {connecting === item.role ? (
                    <div className="w-3.5 h-3.5 border border-sky-500/30 border-t-sky-400 rounded-full animate-spin" />
                  ) : (
                    <Plus className="w-3.5 h-3.5" />
                  )}
                </button>
              )
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="tech-card rounded-2xl overflow-hidden">
      <div className="h-0.5 bg-gradient-to-r from-sky-500 via-cyan-400 to-fuchsia-400" />
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-sky-400" />
            Мої ролі
          </h3>
          <span className="text-xs px-2 py-0.5 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-400 font-medium">
            {availableRoles.length} підключено
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {roleCards.map((item) =>
            item.connected ? (
              <button
                key={item.role}
                onClick={() => handleSwitch(item.role)}
                disabled={switching}
                className={`relative p-4 rounded-xl border transition-all text-left ${
                  activeRole === item.role
                    ? `${item.activeColor} ${item.borderColor} shadow-[0_0_20px_rgba(56,189,248,0.08)]`
                    : 'bg-white/3 border-sky-500/10 hover:border-sky-500/25 hover:bg-sky-500/5'
                }`}
              >
                {activeRole === item.role && (
                  <div className="absolute top-2.5 right-2.5">
                    <CheckCircle className="w-4 h-4" />
                  </div>
                )}
                <div className="flex items-center gap-2 mb-2">
                  {item.icon}
                  <div className="text-sm font-bold">{item.title}</div>
                </div>
                <div className="text-xs text-slate-500">{item.subtitle}</div>
              </button>
            ) : (
              <button
                key={item.role}
                onClick={() => handleConnectRole(item.role)}
                disabled={!!connecting}
                className="p-4 rounded-xl border border-dashed border-slate-600 bg-white/3 hover:bg-white/5 hover:border-slate-400 transition-all text-left"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-sm font-bold text-white mb-1">
                      {item.icon}
                      Підключити роль: {item.title}
                    </div>
                    <div className="text-xs text-slate-500">{item.subtitle}</div>
                  </div>
                  {connecting === item.role ? (
                    <div className="w-4 h-4 border border-sky-500/30 border-t-sky-400 rounded-full animate-spin" />
                  ) : (
                    <Plus className="w-4 h-4 text-slate-400" />
                  )}
                </div>
              </button>
            )
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, profile, updateProfile, loading, getAvailableRoles, hasRole } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const initialTab = (searchParams.get('tab') as Tab) ?? 'overview';
  const [activeTab, setActiveTab] = useState<Tab>(initialTab);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [boostingId, setBoostingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);


  const [conversations, setConversations] = useState<ConvWithParticipant[]>([]);
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [msgTab, setMsgTab] = useState<'inbox' | 'sent'>('inbox');

  const [form, setForm] = useState({
    full_name: '',
    city: '',
    phone: '',
    telegram: '',
    bio: '',
    printer_models: '',
    printer_count: '',
    max_print_size: '',
    supported_materials: [] as string[],
    avatar_url: '',
    price_per_gram: '',
    designer_bio: '',
    specialization: [] as string[],
    software_tools: [] as string[],
    experience_years: '',
    designer_price: '',
    portfolio_images: [] as string[],
  });

  const [newSpecialization, setNewSpecialization] = useState('');
  const [newSoftwareTool, setNewSoftwareTool] = useState('');
  const [newPortfolioImage, setNewPortfolioImage] = useState('');

  const loadConversations = useCallback(async () => {
    if (!user) return;
    try {
      const { data } = await supabase
  .from('conversations')
  .select('*')
  .or(`participant_1_id.eq.${user.id},participant_2_id.eq.${user.id}`)
  .order('last_message_at', { ascending: false });

if (!data) return;

const conversationRows = data as Conversation[];

const enriched: ConvWithParticipant[] = await Promise.all(
  conversationRows.map(async (conv) => {
          const otherId = conv.participant_1_id === user.id ? conv.participant_2_id : conv.participant_1_id;
          const [profileRes, lastMsgRes, unreadRes] = await Promise.all([
            supabase.from('profiles').select('*').eq('id', otherId).maybeSingle(),
            supabase
              .from('messages')
              .select('*')
              .eq('conversation_id', conv.id)
              .order('created_at', { ascending: false })
              .limit(1)
              .maybeSingle(),
            supabase
              .from('messages')
              .select('*', { count: 'exact', head: true })
              .eq('conversation_id', conv.id)
              .eq('is_read', false)
              .neq('sender_id', user.id),
          ]);
          return {
            ...conv,
            other: profileRes.data as Profile | null,
            lastMessage: lastMsgRes.data ?? undefined,
            unreadCount: unreadRes.count ?? 0,
          };
        })
      );
      setConversations(enriched);
    } finally {
      setLoadingConvs(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) loadConversations();
  }, [user, loadConversations]);

  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel('profile_page_msgs')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, loadConversations)
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user, loadConversations]);

  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name || '',
        city: profile.city || '',
        phone: profile.phone || '',
        telegram: profile.telegram || '',
        bio: profile.bio || '',
        printer_models: (profile.printer_models || []).join(', '),
        printer_count: profile.printer_count != null ? String(profile.printer_count) : '',
        max_print_size: profile.max_print_size || '',
        supported_materials: profile.supported_materials || [],
        avatar_url: profile.avatar_url || '',
        price_per_gram: profile.price_per_gram != null ? String(profile.price_per_gram) : '',
        designer_bio: profile.designer_bio || '',
        specialization: profile.specialization || [],
        software_tools: profile.software_tools || [],
        experience_years: profile.experience_years != null ? String(profile.experience_years) : '',
        designer_price: profile.designer_price != null ? String(profile.designer_price) : '',
        portfolio_images: profile.portfolio_images || [],
      });
      const execRole = profile.active_role === 'executor';
loadOrders(profile.id, execRole);
    }
  }, [profile]);

  const loadOrders = async (userId: string, executorRole: boolean) => {
    setOrdersLoading(true);
    try {
      const query = supabase.from('orders').select('*').order('created_at', { ascending: false });
      const { data } = executorRole
        ? await query.eq('selected_executor_id', userId)
        : await query.eq('customer_id', userId);
      if (data) setOrders(data);
    } finally {
      setOrdersLoading(false);
    }
  };

  const handleBoost = async (orderId: string) => {
    setBoostingId(orderId);
    try {
      const { error } = await supabaseRaw
  .from('orders')
  .update({ boosted_at: new Date().toISOString() })
  .eq('id', orderId);
      if (error) throw error;
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, boosted_at: new Date().toISOString() } : o))
      );
    } catch (err: unknown) {
      alert('Помилка: ' + (err as Error).message);
    } finally {
      setBoostingId(null);
    }
  };

  const handleDelete = async (orderId: string) => {
    setDeletingId(orderId);
    setConfirmDeleteId(null);
    try {
      const { error } = await supabaseRaw.from('orders').delete().eq('id', orderId);
      if (error) throw error;
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
    } catch (err: unknown) {
      alert('Помилка видалення: ' + (err as Error).message);
    } finally {
      setDeletingId(null);
    }
  };

  const toggleMaterial = (mat: string) => {
    setForm((prev) => ({
      ...prev,
      supported_materials: prev.supported_materials.includes(mat)
        ? prev.supported_materials.filter((m) => m !== mat)
        : [...prev.supported_materials, mat],
    }));
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setUploadingAvatar(true);
    try {
      const ext = file.name.split('.').pop();
      const path = `avatars/${user.id}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(path, file, { upsert: true });
      if (uploadError) throw uploadError;
      const { data } = supabase.storage.from('avatars').getPublicUrl(path);
      const url = data.publicUrl + '?t=' + Date.now();
      setForm((prev) => ({ ...prev, avatar_url: url }));
    } catch (err: unknown) {
      alert('Помилка завантаження аватара: ' + (err as Error).message);
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const printerModels = form.printer_models
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      await updateProfile({
        full_name: form.full_name,
        city: form.city || null,
        phone: form.phone || null,
        telegram: form.telegram || null,
        bio: form.bio || null,
        avatar_url: form.avatar_url || null,
        printer_models: printerModels.length > 0 ? printerModels : null,
        printer_count: form.printer_count ? parseInt(form.printer_count, 10) : null,
        max_print_size: form.max_print_size || null,
        supported_materials: form.supported_materials.length > 0 ? form.supported_materials : null,
        price_per_gram: form.price_per_gram ? parseFloat(form.price_per_gram) : null,
        designer_bio: form.designer_bio || null,
        specialization: form.specialization.length > 0 ? form.specialization : null,
        software_tools: form.software_tools.length > 0 ? form.software_tools : null,
        experience_years: form.experience_years ? parseInt(form.experience_years, 10) : null,
        designer_price: form.designer_price ? parseFloat(form.designer_price) : null,
        portfolio_images: form.portfolio_images.length > 0 ? form.portfolio_images : null,
      });
      setSuccessMsg('Профіль збережено!');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err: unknown) {
      alert('Помилка збереження: ' + (err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070b14] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-sky-500/30 border-t-sky-400 rounded-full animate-spin" />
      </div>
    );
  }

  if (!user || !profile) {
    navigate('/auth');
    return null;
  }

  const availableRoles = getAvailableRoles();
const isExecutorRole = profile.active_role === 'executor';
const isDesigner = availableRoles.includes('designer');


  const initials = profile.full_name.charAt(0).toUpperCase();
  const inputCls = "w-full px-4 py-3 bg-white/5 border border-sky-500/20 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-sky-500/50 focus:ring-1 focus:ring-sky-500/30 transition-all text-sm";
  const labelCls = "block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2";

  const canBoost = (order: Order) => {
    if (!order.boosted_at) return true;
    const diff = Date.now() - new Date(order.boosted_at).getTime();
    return diff > 24 * 60 * 60 * 1000;
  };

  const openOrders = orders.filter((o) => o.status === 'open').length;
  const completedOrders = orders.filter((o) => o.status === 'completed').length;


  const inboxConvs = conversations.filter((c) => c.lastMessage && c.lastMessage.sender_id !== user.id);
  const sentConvs = conversations.filter((c) => c.lastMessage && c.lastMessage.sender_id === user.id);
  const tabConvs = msgTab === 'inbox' ? inboxConvs : sentConvs;
  const totalUnread = conversations.reduce((s, c) => s + c.unreadCount, 0);



  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Огляд', icon: <User className="w-4 h-4" /> },
    { id: 'personal', label: 'Особисті дані', icon: <Settings className="w-4 h-4" /> },
    ...(hasRole('executor') ? [{ id: 'executor' as Tab, label: 'Виконавець', icon: <Printer className="w-4 h-4" /> }] : []),
    ...(hasRole('designer') ? [{ id: 'designer' as Tab, label: 'Дизайнер', icon: <Palette className="w-4 h-4" /> }] : []),
    { id: 'orders', label: `Замовлення${orders.length ? ` (${orders.length})` : ''}`, icon: <Package className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#070b14] py-10">
      {confirmDeleteId && (
        <ConfirmModal
          message="Ви впевнені, що хочете видалити це замовлення? Цю дію неможливо скасувати."
          onConfirm={() => handleDelete(confirmDeleteId)}
          onCancel={() => setConfirmDeleteId(null)}
        />
      )}

      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs text-slate-600 mb-3">
            <Link to="/" className="hover:text-slate-400 transition-colors">Головна</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-slate-500">Особистий кабінет</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Особистий кабінет
          </h1>
          <p className="text-slate-500 text-sm">Керуйте своїм профілем та замовленнями</p>
        </div>


        <div className="lg:hidden mb-4">
          <RoleSwitcher compact />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6">
          <div className="space-y-4">
            <div className="tech-card rounded-2xl overflow-hidden hidden lg:block">
              <div className="h-0.5 bg-gradient-to-r from-sky-500 to-cyan-400" />
              <div className="p-6 text-center">
                <div className="relative inline-block mb-4">
                  {form.avatar_url ? (
                    <img
                      src={form.avatar_url}
                      alt="Аватар"
                      className="w-20 h-20 rounded-2xl object-cover border-2 border-sky-500/30 shadow-[0_0_20px_rgba(56,189,248,0.15)] mx-auto"
                    />
                  ) : (
                    <div className="w-20 h-20 bg-gradient-to-br from-sky-500 to-cyan-400 rounded-2xl flex items-center justify-center text-white font-bold text-3xl shadow-[0_0_20px_rgba(56,189,248,0.2)] mx-auto">
                      {initials}
                    </div>
                  )}
                  {uploadingAvatar && (
                    <div className="absolute inset-0 bg-black/60 rounded-2xl flex items-center justify-center">
                      <div className="w-5 h-5 border-2 border-sky-400/30 border-t-sky-400 rounded-full animate-spin" />
                    </div>
                  )}
                  <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingAvatar}
                    className="absolute -bottom-2 -right-2 w-7 h-7 rounded-lg bg-sky-500 hover:bg-sky-400 border border-sky-400/50 flex items-center justify-center transition-all shadow-[0_0_10px_rgba(56,189,248,0.4)] disabled:opacity-50"
                    title="Змінити фото"
                  >
                    <Camera className="w-3.5 h-3.5 text-white" />
                  </button>
                </div>

                <h2 className="text-base font-bold text-white mb-0.5" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                  {profile.full_name}
                </h2>
                <p className="text-xs text-slate-500 mb-3">{profile.email}</p>

                {profile.city && (
                  <div className="flex items-center justify-center gap-1 text-xs text-slate-500 mb-3">
                    <MapPin className="w-3 h-3" />
                    {profile.city}
                  </div>
                )}

                <div className="flex items-center justify-center gap-2 flex-wrap mb-4">
                {hasRole('customer') && (
  <span className="px-2 py-1 text-xs rounded bg-sky-500/20 text-sky-300">
    Замовник
  </span>
)}

{hasRole('executor') && (
  <span className="px-2 py-1 text-xs rounded bg-teal-500/20 text-teal-300">
    Виконавець
  </span>
)}

{hasRole('designer') && (
  <span className="px-2 py-1 text-xs rounded bg-fuchsia-500/20 text-fuchsia-300">
    Дизайнер
  </span>
)}
                  {profile.early_access && (
                    <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/25 flex items-center gap-1">
                      <Zap className="w-2.5 h-2.5" />
                      Ранній
                    </span>
                  )}
                </div>

                {hasRole('executor') ? (
                  <div className="flex items-center justify-center gap-1 text-sm text-amber-400 font-semibold mb-1">
                    <Star className="w-4 h-4 fill-amber-400" />
                    {profile.rating.toFixed(1)}
                    <span className="text-xs text-slate-600 font-normal ml-0.5">рейтинг</span>
                  </div>
                ) : null}

                {profile.completed_orders_count > 0 && (
                  <div className="flex items-center justify-center gap-1 text-xs text-slate-500">
                    <Award className="w-3 h-3" />
                    {profile.completed_orders_count} виконано
                  </div>
                )}
              </div>
            </div>

            <div className="hidden lg:block">
              <RoleSwitcher />
            </div>

            <div className="tech-card rounded-2xl overflow-hidden hidden lg:block">
              <div className="p-3">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-left ${
                      activeTab === tab.id
                        ? 'bg-sky-500/15 text-sky-300 border border-sky-500/25'
                        : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    {tab.icon}
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="min-w-0">
            <div className="lg:hidden mb-4 overflow-x-auto">
              <div className="flex gap-1 p-1 bg-white/5 border border-sky-500/10 rounded-2xl min-w-max">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                      activeTab === tab.id
                        ? 'bg-sky-500/15 text-sky-300 border border-sky-500/25'
                        : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    {tab.icon}
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {activeTab === 'overview' && (
              <div className="space-y-4">
                <div className="tech-card rounded-2xl overflow-hidden">
                  <div className="h-0.5 bg-gradient-to-r from-sky-500 to-cyan-400" />
                  <div className="p-6">
                    <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                      <User className="w-4 h-4 text-sky-400" />
                      Статистика
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      <div className="bg-white/3 border border-sky-500/10 rounded-xl p-4 text-center">
                        <div className="text-2xl font-bold text-white" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                          {orders.length}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">Замовлень</div>
                      </div>
                      <div className="bg-white/3 border border-emerald-500/10 rounded-xl p-4 text-center">
                        <div className="text-2xl font-bold text-emerald-400" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                          {openOrders}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">Відкритих</div>
                      </div>
                      <div className="bg-white/3 border border-amber-500/10 rounded-xl p-4 text-center">
                        <div className="text-2xl font-bold text-amber-400" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                          {completedOrders}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">Завершених</div>
                      </div>
                    </div>
                  </div>
                </div>

                {profile.bio && (
                  <div className="tech-card rounded-2xl overflow-hidden">
                    <div className="h-0.5 bg-gradient-to-r from-slate-600 to-slate-500" />
                    <div className="p-6">
                      <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                        <FileText className="w-4 h-4 text-slate-400" />
                        Про себе
                      </h3>
                      <p className="text-sm text-slate-400 leading-relaxed">{profile.bio}</p>
                    </div>
                  </div>
                )}

                <div className="tech-card rounded-2xl overflow-hidden">
                  <div className="h-0.5 bg-gradient-to-r from-slate-600 to-slate-500" />
                  <div className="p-6">
                    <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                      <Settings className="w-4 h-4 text-slate-400" />
                      Контакти
                    </h3>
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-3 text-sm">
                        <div className="w-8 h-8 rounded-lg bg-white/5 border border-sky-500/10 flex items-center justify-center flex-shrink-0">
                          <User className="w-3.5 h-3.5 text-sky-400" />
                        </div>
                        <div>
                          <div className="text-xs text-slate-600">Email</div>
                          <div className="text-slate-300">{profile.email}</div>
                        </div>
                      </div>
                      {profile.phone && (
                        <div className="flex items-center gap-3 text-sm">
                          <div className="w-8 h-8 rounded-lg bg-white/5 border border-sky-500/10 flex items-center justify-center flex-shrink-0">
                            <Phone className="w-3.5 h-3.5 text-sky-400" />
                          </div>
                          <div>
                            <div className="text-xs text-slate-600">Телефон</div>
                            <div className="text-slate-300">{profile.phone}</div>
                          </div>
                        </div>
                      )}
                      {profile.telegram && (
                        <div className="flex items-center gap-3 text-sm">
                          <div className="w-8 h-8 rounded-lg bg-white/5 border border-sky-500/10 flex items-center justify-center flex-shrink-0">
                            <MessageCircle className="w-3.5 h-3.5 text-sky-400" />
                          </div>
                          <div>
                            <div className="text-xs text-slate-600">Telegram</div>
                            <div className="text-slate-300">{profile.telegram}</div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {hasRole('executor') && profile.printer_models && profile.printer_models.length > 0 && (
                  <div className="tech-card rounded-2xl overflow-hidden">
                    <div className="h-0.5 bg-gradient-to-r from-teal-500 to-emerald-400" />
                    <div className="p-6">
                      <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                        <Printer className="w-4 h-4 text-teal-400" />
                        Обладнання
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {profile.printer_models.map((m) => (
                          <span key={m} className="px-2.5 py-1 bg-teal-500/10 border border-teal-500/20 text-teal-400 rounded-lg text-xs font-medium">
                            {m}
                          </span>
                        ))}
                      </div>
                      {profile.supported_materials && profile.supported_materials.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {profile.supported_materials.map((m) => (
                            <span key={m} className="px-2.5 py-1 bg-sky-500/10 border border-sky-500/20 text-sky-400 rounded-lg text-xs">
                              {m}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Messages block in overview */}
            {activeTab === 'overview' && (
              <div className="tech-card rounded-2xl overflow-hidden">
                <div className="h-0.5 bg-gradient-to-r from-cyan-500/40 to-sky-500/20" />
                <div className="p-6">
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-sky-500/10 border border-sky-500/20 rounded-xl flex items-center justify-center">
                        <MessageCircle className="w-4 h-4 text-sky-400" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-white" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                          Мої повідомлення
                        </h3>
                        {totalUnread > 0 && (
                          <p className="text-xs text-sky-400 font-medium">{totalUnread} непрочитаних</p>
                        )}
                      </div>
                      {totalUnread > 0 && (
                        <div className="relative flex items-center justify-center">
                          <span className="absolute w-5 h-5 rounded-full bg-sky-500/40 animate-ping" />
                          <span className="relative w-3 h-3 rounded-full bg-sky-400" />
                        </div>
                      )}
                    </div>
                    <Link
                      to="/messages"
                      className="flex items-center gap-1.5 text-xs text-sky-400 hover:text-sky-300 font-semibold transition-colors"
                    >
                      Усі розмови
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  <div className="flex gap-1 mb-4 p-1 bg-white/3 rounded-xl w-fit">
                    <button
                      onClick={() => setMsgTab('inbox')}
                      className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                        msgTab === 'inbox'
                          ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                          : 'text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      <Inbox className="w-3.5 h-3.5" />
                      Вхідні
                      {inboxConvs.filter((c) => c.unreadCount > 0).length > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-sky-500 text-white text-xs font-bold leading-none">
                          {inboxConvs.filter((c) => c.unreadCount > 0).length}
                        </span>
                      )}
                    </button>
                    <button
                      onClick={() => setMsgTab('sent')}
                      className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                        msgTab === 'sent'
                          ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                          : 'text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      <Send className="w-3.5 h-3.5" />
                      Надіслані
                    </button>
                  </div>

                  {loadingConvs ? (
                    <div className="flex justify-center py-6">
                      <div className="w-5 h-5 border-2 border-sky-500/30 border-t-sky-400 rounded-full animate-spin" />
                    </div>
                  ) : tabConvs.length === 0 ? (
                    <div className="text-center py-8 px-4">
                      <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center mx-auto mb-3">
                        {msgTab === 'inbox' ? (
                          <Inbox className="w-5 h-5 text-slate-600" />
                        ) : (
                          <Send className="w-5 h-5 text-slate-600" />
                        )}
                      </div>
                      <p className="text-slate-500 text-sm">
                        {msgTab === 'inbox' ? 'Немає вхідних повідомлень' : 'Немає надісланих повідомлень'}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {tabConvs.slice(0, 5).map((conv) => (
                        <Link
                          key={conv.id}
                          to={`/messages/${conv.id}`}
                          className={`flex items-center gap-3 p-3 rounded-xl transition-all hover:bg-white/5 group ${
                            conv.unreadCount > 0 ? 'bg-sky-500/5 border border-sky-500/15' : 'border border-transparent'
                          }`}
                        >
                          <div className="relative flex-shrink-0">
                            {conv.other?.avatar_url ? (
                              <img src={conv.other.avatar_url} alt={conv.other.full_name} className="w-10 h-10 rounded-xl object-cover" />
                            ) : (
                              <div className="w-10 h-10 bg-gradient-to-br from-sky-500 to-cyan-400 rounded-xl flex items-center justify-center text-white text-sm font-bold">
                                {conv.other?.full_name?.charAt(0) ?? '?'}
                              </div>
                            )}
                            {conv.unreadCount > 0 && (
                              <span className="absolute -top-1 -right-1 w-4 h-4 bg-sky-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                                {conv.unreadCount > 9 ? '9+' : conv.unreadCount}
                              </span>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-0.5">
                              <span className={`text-sm font-semibold truncate ${conv.unreadCount > 0 ? 'text-white' : 'text-slate-300'}`}>
                                {conv.other?.full_name ?? 'Невідомий'}
                              </span>
                              {conv.lastMessage && (
                                <span className="text-xs text-slate-600 flex-shrink-0 ml-2">
                                  {formatMsgTime(conv.lastMessage.created_at)}
                                </span>
                              )}
                            </div>
                            {conv.lastMessage && (
                              <div className="flex items-center gap-1">
                                {msgTab === 'sent' && (
                                  conv.lastMessage.is_read
                                    ? <CheckCheck className="w-3 h-3 text-sky-400 flex-shrink-0" />
                                    : <Check className="w-3 h-3 text-slate-600 flex-shrink-0" />
                                )}
                                <p className={`text-xs truncate ${conv.unreadCount > 0 ? 'text-slate-300 font-medium' : 'text-slate-500'}`}>
                                  {conv.lastMessage.text}
                                </p>
                              </div>
                            )}
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-sky-400 transition-colors flex-shrink-0" />
                        </Link>
                      ))}
                      {tabConvs.length > 5 && (
                        <Link
                          to="/messages"
                          className="block text-center text-xs text-sky-400 hover:text-sky-300 py-2 transition-colors font-medium"
                        >
                          Показати ще {tabConvs.length - 5} розмов
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'personal' && (
              <form onSubmit={handleSave}>
                <div className="tech-card rounded-2xl overflow-hidden">
                  <div className="h-0.5 bg-gradient-to-r from-sky-500 to-cyan-400" />
                  <div className="p-6 sm:p-8 space-y-5">
                    <h2 className="text-base font-bold text-white mb-2 flex items-center gap-2">
                      <Settings className="w-4 h-4 text-sky-400" />
                      Особисті дані
                    </h2>

                    <div>
                      <label className={labelCls}>Повне ім'я *</label>
                      <input
                        type="text"
                        value={form.full_name}
                        onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                        required
                        className={inputCls}
                        placeholder="Іван Петренко"
                      />
                    </div>

                    <div>
                      <label className={labelCls}>
                        <span className="flex items-center gap-1.5"><MapPin className="w-3 h-3" />Місто</span>
                      </label>
                      <select
                        value={form.city}
                        onChange={(e) => setForm({ ...form, city: e.target.value })}
                        className={inputCls + ' cursor-pointer'}
                      >
                        <option value="" style={{ background: '#0a1020', color: '#64748b' }}>Оберіть місто</option>
                        {CITIES.map((c) => (
                          <option key={c} value={c} style={{ background: '#0a1020', color: '#e2e8f0' }}>{c}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={labelCls}>
                        <span className="flex items-center gap-1.5"><FileText className="w-3 h-3" />Про себе</span>
                      </label>
                      <textarea
                        value={form.bio}
                        onChange={(e) => setForm({ ...form, bio: e.target.value })}
                        rows={4}
                        className={inputCls}
                        placeholder="Розкажіть про свій досвід та спеціалізацію..."
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className={labelCls}>
                          <span className="flex items-center gap-1.5"><Phone className="w-3 h-3" />Телефон</span>
                        </label>
                        <input
                          type="tel"
                          value={form.phone}
                          onChange={(e) => setForm({ ...form, phone: e.target.value })}
                          className={inputCls}
                          placeholder="+380 XX XXX XX XX"
                        />
                      </div>
                      <div>
                        <label className={labelCls}>
                          <span className="flex items-center gap-1.5"><MessageCircle className="w-3 h-3" />Telegram</span>
                        </label>
                        <input
                          type="text"
                          value={form.telegram}
                          onChange={(e) => setForm({ ...form, telegram: e.target.value })}
                          className={inputCls}
                          placeholder="@username"
                        />
                      </div>
                    </div>

                    <div className="pt-2 flex items-center gap-4">
                      <button
                        type="submit"
                        disabled={saving}
                        className="btn-tech-primary px-8 py-3 rounded-xl text-sm font-semibold flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Save className="w-4 h-4" />
                        {saving ? 'Збереження...' : 'Зберегти'}
                      </button>
                      {successMsg && (
                        <span className="text-emerald-400 text-sm font-medium flex items-center gap-1.5">
                          <CheckCircle className="w-4 h-4" />
                          {successMsg}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </form>
            )}

            {activeTab === 'executor' && (
              <form onSubmit={handleSave}>
                <div className="tech-card rounded-2xl overflow-hidden">
                  <div className="h-0.5 bg-gradient-to-r from-teal-500 to-emerald-400" />
                  <div className="p-6 sm:p-8 space-y-5">
                    <h2 className="text-base font-bold text-white mb-2 flex items-center gap-2">
                      <Printer className="w-4 h-4 text-teal-400" />
                      Налаштування виконавця
                    </h2>

                    <div>
                      <label className={labelCls}>
                        <span className="flex items-center gap-1.5"><Printer className="w-3 h-3" />Моделі принтерів (через кому)</span>
                      </label>
                      <input
                        type="text"
                        value={form.printer_models}
                        onChange={(e) => setForm({ ...form, printer_models: e.target.value })}
                        className={inputCls}
                        placeholder="Ender 3, Prusa MK4, Bambu X1"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className={labelCls}>Кількість принтерів</label>
                        <input
                          type="number"
                          min="0"
                          value={form.printer_count}
                          onChange={(e) => setForm({ ...form, printer_count: e.target.value })}
                          className={inputCls}
                          placeholder="2"
                        />
                      </div>
                      <div>
                        <label className={labelCls}>
                          <span className="flex items-center gap-1.5"><Maximize2 className="w-3 h-3" />Макс. розмір друку</span>
                        </label>
                        <input
                          type="text"
                          value={form.max_print_size}
                          onChange={(e) => setForm({ ...form, max_print_size: e.target.value })}
                          className={inputCls}
                          placeholder="300x300x400 мм"
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelCls}>
                        <span className="flex items-center gap-1.5"><Package className="w-3 h-3" />Ціна за грам (грн)</span>
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={form.price_per_gram}
                        onChange={(e) => setForm({ ...form, price_per_gram: e.target.value })}
                        className={inputCls + ' max-w-xs'}
                        placeholder="2.50"
                      />
                      <p className="mt-1.5 text-xs text-slate-600">Вартість одного грама матеріалу у гривнях</p>
                    </div>

                    <div>
                      <label className={labelCls}>
                        <span className="flex items-center gap-1.5"><Layers className="w-3 h-3" />Матеріали для друку</span>
                      </label>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {MATERIALS.map((mat) => (
                          <button
                            key={mat}
                            type="button"
                            onClick={() => toggleMaterial(mat)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                              form.supported_materials.includes(mat)
                                ? 'bg-sky-500/20 border-sky-500/50 text-sky-300 shadow-[0_0_8px_rgba(56,189,248,0.15)]'
                                : 'bg-white/3 border-sky-500/10 text-slate-500 hover:text-slate-300 hover:border-sky-500/20'
                            }`}
                          >
                            {mat}
                          </button>
                        ))}
                      </div>
                    </div>

                    {hasRole('executor') && (
                      <div className="pt-3 border-t border-sky-500/10">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-xs text-slate-500 uppercase tracking-wider font-semibold mb-0.5">Рівень виконавця</div>
                            <div className="text-sm text-white font-semibold capitalize">{profile.executor_level}</div>
                          </div>
                          <div className="text-right">
                            <div className="text-xs text-slate-500 uppercase tracking-wider font-semibold mb-0.5">Комісія платформи</div>
                            <div className="text-sm text-amber-400 font-bold">{profile.commission_rate}%</div>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="pt-2 flex items-center gap-4">
                      <button
                        type="submit"
                        disabled={saving}
                        className="btn-tech-primary px-8 py-3 rounded-xl text-sm font-semibold flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Save className="w-4 h-4" />
                        {saving ? 'Збереження...' : 'Зберегти'}
                      </button>
                      {successMsg && (
                        <span className="text-emerald-400 text-sm font-medium flex items-center gap-1.5">
                          <CheckCircle className="w-4 h-4" />
                          {successMsg}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </form>
            )}


            {activeTab === 'designer' && isDesigner && (
              <form onSubmit={handleSave}>
                <div className="tech-card rounded-2xl overflow-hidden">
                  <div className="h-0.5 bg-gradient-to-r from-rose-500 to-pink-400" />
                  <div className="p-6 sm:p-8 space-y-5">
                    <h2 className="text-base font-bold text-white mb-2 flex items-center gap-2">
                      <Palette className="w-4 h-4 text-rose-400" />
                      Профіль дизайнера
                    </h2>

                    <div>
                      <label className={labelCls}>
                        <span className="flex items-center gap-1.5"><FileText className="w-3 h-3" />Про себе як дизайнер</span>
                      </label>
                      <textarea
                        value={form.designer_bio}
                        onChange={(e) => setForm({ ...form, designer_bio: e.target.value })}
                        rows={4}
                        className={inputCls}
                        placeholder="Опишіть свій стиль, підхід до роботи, що вас надихає..."
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className={labelCls}>
                          <span className="flex items-center gap-1.5"><Briefcase className="w-3 h-3" />Роки досвіду</span>
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="50"
                          value={form.experience_years}
                          onChange={(e) => setForm({ ...form, experience_years: e.target.value })}
                          className={inputCls}
                          placeholder="3"
                        />
                      </div>
                      <div>
                        <label className={labelCls}>
                          <span className="flex items-center gap-1.5"><DollarSign className="w-3 h-3" />Вартість послуг (грн)</span>
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={form.designer_price}
                          onChange={(e) => setForm({ ...form, designer_price: e.target.value })}
                          className={inputCls}
                          placeholder="500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelCls}>
                        <span className="flex items-center gap-1.5"><Layers className="w-3 h-3" />Спеціалізації</span>
                      </label>
                      <div className="flex flex-wrap gap-2 mb-2">
                        {form.specialization.map((s) => (
                          <span key={s} className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-500/10 border border-rose-500/25 text-rose-300 rounded-lg text-xs font-medium">
                            {s}
                            <button
                              type="button"
                              onClick={() => setForm((prev) => ({ ...prev, specialization: prev.specialization.filter((x) => x !== s) }))}
                              className="hover:text-white transition-colors"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newSpecialization}
                          onChange={(e) => setNewSpecialization(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              const v = newSpecialization.trim();
                              if (v && !form.specialization.includes(v)) {
                                setForm((prev) => ({ ...prev, specialization: [...prev.specialization, v] }));
                              }
                              setNewSpecialization('');
                            }
                          }}
                          className={inputCls}
                          placeholder="3D моделювання, Промисловий дизайн..."
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const v = newSpecialization.trim();
                            if (v && !form.specialization.includes(v)) {
                              setForm((prev) => ({ ...prev, specialization: [...prev.specialization, v] }));
                            }
                            setNewSpecialization('');
                          }}
                          className="flex-shrink-0 p-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 hover:border-rose-500/35 text-rose-400 transition-all"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="mt-1.5 text-xs text-slate-600">Натисніть Enter або кнопку + щоб додати</p>
                    </div>

                    <div>
                      <label className={labelCls}>
                        <span className="flex items-center gap-1.5"><Monitor className="w-3 h-3" />Програмне забезпечення</span>
                      </label>
                      <div className="flex flex-wrap gap-2 mb-2">
                        {form.software_tools.map((s) => (
                          <span key={s} className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-500/10 border border-sky-500/20 text-sky-300 rounded-lg text-xs font-medium">
                            {s}
                            <button
                              type="button"
                              onClick={() => setForm((prev) => ({ ...prev, software_tools: prev.software_tools.filter((x) => x !== s) }))}
                              className="hover:text-white transition-colors"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newSoftwareTool}
                          onChange={(e) => setNewSoftwareTool(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              const v = newSoftwareTool.trim();
                              if (v && !form.software_tools.includes(v)) {
                                setForm((prev) => ({ ...prev, software_tools: [...prev.software_tools, v] }));
                              }
                              setNewSoftwareTool('');
                            }
                          }}
                          className={inputCls}
                          placeholder="Blender, Fusion 360, SolidWorks..."
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const v = newSoftwareTool.trim();
                            if (v && !form.software_tools.includes(v)) {
                              setForm((prev) => ({ ...prev, software_tools: [...prev.software_tools, v] }));
                            }
                            setNewSoftwareTool('');
                          }}
                          className="flex-shrink-0 p-3 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/20 hover:border-sky-500/35 text-sky-400 transition-all"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className={labelCls}>
                        <span className="flex items-center gap-1.5"><Package className="w-3 h-3" />Зображення портфоліо (URL)</span>
                      </label>
                      <div className="space-y-2 mb-2">
                        {form.portfolio_images.map((url, i) => (
                          <div key={i} className="flex items-center gap-2">
                            <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 bg-white/5 border border-sky-500/10">
                              <img src={url} alt="" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                            </div>
                            <span className="flex-1 text-xs text-slate-400 truncate">{url}</span>
                            <button
                              type="button"
                              onClick={() => setForm((prev) => ({ ...prev, portfolio_images: prev.portfolio_images.filter((_, j) => j !== i) }))}
                              className="flex-shrink-0 p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/15 text-red-400 transition-all"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="url"
                          value={newPortfolioImage}
                          onChange={(e) => setNewPortfolioImage(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              const v = newPortfolioImage.trim();
                              if (v && !form.portfolio_images.includes(v)) {
                                setForm((prev) => ({ ...prev, portfolio_images: [...prev.portfolio_images, v] }));
                              }
                              setNewPortfolioImage('');
                            }
                          }}
                          className={inputCls}
                          placeholder="https://..."
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const v = newPortfolioImage.trim();
                            if (v && !form.portfolio_images.includes(v)) {
                              setForm((prev) => ({ ...prev, portfolio_images: [...prev.portfolio_images, v] }));
                            }
                            setNewPortfolioImage('');
                          }}
                          className="flex-shrink-0 p-3 rounded-xl bg-teal-500/10 hover:bg-teal-500/20 border border-teal-500/20 hover:border-teal-500/35 text-teal-400 transition-all"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="mt-1.5 text-xs text-slate-600">Додайте посилання на зображення з вашого портфоліо</p>
                    </div>

                    <div className="pt-2 flex items-center gap-4">
                      <button
                        type="submit"
                        disabled={saving}
                        className="btn-tech-primary px-8 py-3 rounded-xl text-sm font-semibold flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Save className="w-4 h-4" />
                        {saving ? 'Збереження...' : 'Зберегти'}
                      </button>
                      {successMsg && (
                        <span className="text-emerald-400 text-sm font-medium flex items-center gap-1.5">
                          <CheckCircle className="w-4 h-4" />
                          {successMsg}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </form>
            )}

            {activeTab === 'orders' && (
              <div className="tech-card rounded-2xl overflow-hidden">
                <div className={`h-0.5 bg-gradient-to-r ${isExecutorRole ? 'from-teal-500 to-emerald-400' : 'from-amber-500 to-orange-400'}`} />
                <div className="p-6 sm:p-8">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-base font-bold text-white flex items-center gap-2">
                      <Package className={`w-4 h-4 ${isExecutorRole ? 'text-teal-400' : 'text-amber-400'}`} />
                      {isExecutorRole ? 'Взяті замовлення' : 'Мої замовлення'}
                    </h2>
                    {!isExecutorRole && (
                      <Link
                        to="/create-order"
                        className="text-xs text-sky-400 hover:text-sky-300 flex items-center gap-1 transition-colors bg-sky-500/10 hover:bg-sky-500/15 border border-sky-500/20 px-3 py-1.5 rounded-lg"
                      >
                        + Нове замовлення
                      </Link>
                    )}
                  </div>

                  {ordersLoading ? (
                    <div className="py-10 flex items-center justify-center">
                      <div className="w-6 h-6 border-2 border-sky-500/30 border-t-sky-400 rounded-full animate-spin" />
                    </div>
                  ) : orders.length === 0 ? (
                    <div className="py-12 text-center">
                      <Package className="w-12 h-12 text-slate-700 mx-auto mb-3" />
                      {isExecutorRole ? (
                        <>
                          <p className="text-slate-400 text-sm font-medium mb-1">Ви ще не взяли жодного замовлення</p>
                          <p className="text-slate-600 text-xs mb-4">Знайдіть замовлення в кабінеті виконавця та подайте пропозицію</p>
                          <Link
                            to="/executor-dashboard"
                            className="inline-flex items-center gap-2 btn-tech-primary px-5 py-2.5 rounded-xl text-sm font-semibold"
                          >
                            Перейти до кабінету
                            <ChevronRight className="w-4 h-4" />
                          </Link>
                        </>
                      ) : (
                        <>
                          <p className="text-slate-400 text-sm font-medium mb-1">У вас ще немає замовлень</p>
                          <p className="text-slate-600 text-xs mb-4">Створіть перше замовлення і отримайте пропозиції від виконавців</p>
                          <Link
                            to="/create-order"
                            className="inline-flex items-center gap-2 btn-tech-primary px-5 py-2.5 rounded-xl text-sm font-semibold"
                          >
                            Створити замовлення
                            <ChevronRight className="w-4 h-4" />
                          </Link>
                        </>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {orders.map((order) => {
                        const boosted = order.boosted_at && !canBoost(order);
                        const isDeleting = deletingId === order.id;
                        const isBoosting = boostingId === order.id;

                        return (
                          <div
                            key={order.id}
                            className={`rounded-xl border transition-all ${
                              isExecutorRole
                                ? 'bg-teal-500/5 border-teal-500/15 hover:border-teal-500/25'
                                : boosted
                                ? 'bg-amber-500/5 border-amber-500/20'
                                : 'bg-white/3 border-sky-500/10 hover:border-sky-500/20'
                            }`}
                          >
                            <div className="p-4">
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex-1 min-w-0">
                                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                                    <Link
                                      to={`/orders/${order.id}`}
                                      className="text-sm font-semibold text-white hover:text-sky-300 transition-colors truncate"
                                    >
                                      {order.title}
                                    </Link>
                                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${statusColors[order.status] || statusColors.open}`}>
                                      {statusLabels[order.status] || order.status}
                                    </span>
                                    {!isExecutorRole && boosted && (
                                      <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/25 flex items-center gap-1">
                                        <ArrowUp className="w-2.5 h-2.5" />
                                        Піднято
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-3 text-xs text-slate-500">
                                    <span className="flex items-center gap-1">
                                      <Clock className="w-3 h-3" />
                                      До {new Date(order.deadline).toLocaleDateString('uk-UA')}
                                    </span>
                                    <span className={`font-semibold ${isExecutorRole ? 'text-teal-400' : 'text-sky-400'}`}>{order.budget} грн</span>
                                  </div>
                                </div>

                                {!isExecutorRole && (
                                  <div className="flex items-center gap-1.5 flex-shrink-0">
                                    {order.status === 'open' && (
                                      <>
                                        <button
                                          onClick={() => handleBoost(order.id)}
                                          disabled={isBoosting || !!boosted}
                                          title={boosted ? 'Підняти можна раз на 24 години' : 'Підняти вверх списку'}
                                          className={`p-2 rounded-lg border text-xs font-medium transition-all flex items-center gap-1 ${
                                            boosted
                                              ? 'bg-amber-500/5 border-amber-500/15 text-amber-500/50 cursor-not-allowed'
                                              : 'bg-amber-500/10 hover:bg-amber-500/20 border-amber-500/20 hover:border-amber-500/35 text-amber-400 hover:text-amber-300'
                                          } disabled:opacity-50`}
                                        >
                                          {isBoosting ? (
                                            <div className="w-3.5 h-3.5 border border-amber-400/30 border-t-amber-400 rounded-full animate-spin" />
                                          ) : (
                                            <ArrowUp className="w-3.5 h-3.5" />
                                          )}
                                        </button>
                                        <Link
                                          to={`/orders/${order.id}/edit`}
                                          className="p-2 rounded-lg border bg-sky-500/10 hover:bg-sky-500/20 border-sky-500/20 hover:border-sky-500/35 text-sky-400 hover:text-sky-300 transition-all"
                                          title="Редагувати"
                                        >
                                          <Pencil className="w-3.5 h-3.5" />
                                        </Link>
                                      </>
                                    )}
                                    <button
                                      onClick={() => setConfirmDeleteId(order.id)}
                                      disabled={isDeleting}
                                      title="Видалити замовлення"
                                      className="p-2 rounded-lg border bg-red-500/10 hover:bg-red-500/20 border-red-500/20 hover:border-red-500/35 text-red-400 hover:text-red-300 transition-all disabled:opacity-50"
                                    >
                                      {isDeleting ? (
                                        <div className="w-3.5 h-3.5 border border-red-400/30 border-t-red-400 rounded-full animate-spin" />
                                      ) : (
                                        <Trash2 className="w-3.5 h-3.5" />
                                      )}
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
