import { useState, useEffect, useMemo } from 'react';
import { Plus, Search, ShieldCheck, RefreshCw, ChevronDown } from 'lucide-react';
import { supabase } from '../lib/supabase';
import AdminNewsForm, { NewsArticle, NewsFormData } from '../components/admin/AdminNewsForm';
import AdminNewsTable from '../components/admin/AdminNewsTable';
import { ToastContainer, useToast } from '../components/admin/Toast';

type StatusFilter = 'all' | 'published' | 'draft';

export default function AdminNews() {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<NewsArticle | null>(null);
  const { toasts, addToast, removeToast } = useToast();

  useEffect(() => {
    loadArticles();
  }, []);

  const loadArticles = async (quiet = false) => {
    if (!quiet) setLoading(true);
    else setRefreshing(true);
    const { data, error } = await supabase
      .from('news')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) addToast(error.message, 'error');
    else setArticles(data ?? []);
    setLoading(false);
    setRefreshing(false);
  };

  const filtered = useMemo(() => {
    let list = articles;
    if (statusFilter !== 'all') list = list.filter((a) => a.status === statusFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.author.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q) ||
          a.excerpt?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [articles, search, statusFilter]);

  const stats = useMemo(() => ({
    total: articles.length,
    published: articles.filter((a) => a.status === 'published').length,
    draft: articles.filter((a) => a.status === 'draft').length,
  }), [articles]);

  const openCreate = () => {
    setEditTarget(null);
    setFormOpen(true);
  };

  const openEdit = (article: NewsArticle) => {
    setEditTarget(article);
    setFormOpen(true);
  };

  const handleSave = async (data: NewsFormData) => {
    if (editTarget) {
      const { error } = await supabase
        .from('news')
        .update(data)
        .eq('id', editTarget.id)
        .select()
        .maybeSingle();
      if (error) throw error;
      addToast('Новину оновлено', 'success');
    } else {
      const { error } = await supabase
        .from('news')
        .insert(data)
        .select()
        .single();
      if (error) throw error;
      addToast('Новину успішно створено', 'success');
    }
    setFormOpen(false);
    setEditTarget(null);
    await loadArticles(true);
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('news').delete().eq('id', id);
    if (error) { addToast(error.message, 'error'); return; }
    setArticles((prev) => prev.filter((a) => a.id !== id));
    addToast('Новину видалено', 'info');
  };

  const handleToggleStatus = async (article: NewsArticle) => {
    const newStatus = article.status === 'published' ? 'draft' : 'published';
    const { error } = await supabase
      .from('news')
      .update({ status: newStatus })
      .eq('id', article.id);
    if (error) { addToast(error.message, 'error'); return; }
    setArticles((prev) =>
      prev.map((a) => (a.id === article.id ? { ...a, status: newStatus } : a))
    );
    addToast(
      newStatus === 'published' ? 'Новину опубліковано' : 'Новину знято з публікації',
      'success'
    );
  };

  return (
    <div className="min-h-screen bg-[#070b14]">
      <div className="relative border-b border-sky-500/10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(14,165,233,0.07)_0%,transparent_65%)]" />
        <div className="absolute inset-0 grid-lines opacity-[0.04]" style={{ backgroundSize: '48px 48px' }} />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div>
              <div className="inline-flex items-center gap-1.5 bg-red-500/10 border border-red-500/20 text-red-400 px-3 py-1 rounded-full text-xs font-bold tracking-wide mb-3">
                <ShieldCheck className="w-3 h-3" />
                ADMIN PANEL
              </div>
              <h1
                className="text-3xl sm:text-4xl font-bold text-white leading-tight"
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
              >
                Керування <span className="text-gradient-cyan">новинами</span>
              </h1>
              <div className="flex items-center gap-4 mt-3">
                <Stat label="Всього" value={stats.total} />
                <div className="w-px h-5 bg-white/10" />
                <Stat label="Опубліковано" value={stats.published} accent="emerald" />
                <div className="w-px h-5 bg-white/10" />
                <Stat label="Чернетки" value={stats.draft} accent="slate" />
              </div>
            </div>
            <button
              onClick={openCreate}
              className="flex items-center gap-2 btn-tech-primary px-6 py-3 rounded-xl text-sm font-bold self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              Додати новину
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Пошук по заголовку, автору, категорії..."
              className="w-full bg-white/5 border border-white/10 text-slate-300 placeholder-slate-600 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-sky-500/50 focus:bg-white/7 transition-all"
            />
          </div>

          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="appearance-none bg-white/5 border border-white/10 text-slate-300 rounded-xl pl-4 pr-10 py-2.5 text-sm focus:outline-none focus:border-sky-500/50 transition-all cursor-pointer"
            >
              <option value="all">Всі статуси</option>
              <option value="published">Опубліковано</option>
              <option value="draft">Чернетки</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
          </div>

          <button
            onClick={() => loadArticles(true)}
            disabled={refreshing}
            title="Оновити"
            className="p-2.5 rounded-xl border border-white/10 text-slate-500 hover:text-sky-400 hover:border-sky-500/30 hover:bg-sky-500/5 transition-all"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {search || statusFilter !== 'all' ? (
          <p className="text-xs text-slate-600 mb-4">
            Знайдено: {filtered.length} {filtered.length === 1 ? 'стаття' : 'статей'}
          </p>
        ) : null}

        {loading ? (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 rounded-xl bg-white/3 border border-white/5 animate-pulse" />
            ))}
          </div>
        ) : (
          <AdminNewsTable
            articles={filtered}
            onEdit={openEdit}
            onDelete={handleDelete}
            onToggleStatus={handleToggleStatus}
          />
        )}
      </div>

      {formOpen && (
        <AdminNewsForm
          initial={editTarget}
          onSave={handleSave}
          onClose={() => { setFormOpen(false); setEditTarget(null); }}
        />
      )}

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: number; accent?: string }) {
  const color = accent === 'emerald'
    ? 'text-emerald-400'
    : accent === 'slate'
    ? 'text-slate-400'
    : 'text-sky-400';

  return (
    <div className="flex items-center gap-1.5">
      <span className={`text-base font-bold ${color}`}>{value}</span>
      <span className="text-xs text-slate-600">{label}</span>
    </div>
  );
}
