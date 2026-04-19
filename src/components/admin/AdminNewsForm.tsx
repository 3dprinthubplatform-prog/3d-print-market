import { useState, useEffect, useRef } from 'react';
import { X, Save, AlertCircle, ExternalLink, Upload, Link as LinkIcon, Loader2 } from 'lucide-react';
import RichTextEditor from './RichTextEditor';
import { supabase } from '../../lib/supabase';

export interface NewsArticle {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  image_url: string;
  category: string;
  author: string;
  status: 'published' | 'draft';
  published_at: string;
  created_at: string;
}

export type NewsFormData = Omit<NewsArticle, 'id' | 'created_at'>;

interface AdminNewsFormProps {
  initial?: NewsArticle | null;
  onSave: (data: NewsFormData) => Promise<void>;
  onClose: () => void;
}

const CATEGORIES = ['Новини', 'Технології', '3D-принтери', 'Виставки', 'Бізнес', 'Матеріали'];

function slugify(text: string) {
  let s = text;
  try { s = new URL(text).pathname.split('/').filter(Boolean).pop() ?? text; } catch {}
  return s
    .toLowerCase()
    .replace(/[ії]/g, 'i')
    .replace(/[єе]/g, 'e')
    .replace(/[аа]/g, 'a')
    .replace(/[оо]/g, 'o')
    .replace(/[уу]/g, 'u')
    .replace(/[?&#=+%]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

const EMPTY: NewsFormData = {
  slug: '',
  title: '',
  excerpt: '',
  content: '',
  image_url: '',
  category: 'Новини',
  author: '',
  status: 'draft',
  published_at: new Date().toISOString().slice(0, 16),
};

export default function AdminNewsForm({ initial, onSave, onClose }: AdminNewsFormProps) {
  const [form, setForm] = useState<NewsFormData>(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [slugManual, setSlugManual] = useState(false);
  const [imagePreview, setImagePreview] = useState(false);
  const [imageTab, setImageTab] = useState<'url' | 'upload'>('url');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initial) {
      setForm({
        slug: initial.slug,
        title: initial.title,
        excerpt: initial.excerpt,
        content: initial.content,
        image_url: initial.image_url,
        category: initial.category,
        author: initial.author,
        status: initial.status,
        published_at: initial.published_at?.slice(0, 16) ?? new Date().toISOString().slice(0, 16),
      });
      setSlugManual(true);
    } else {
      setForm(EMPTY);
      setSlugManual(false);
    }
  }, [initial]);

  const set = <K extends keyof NewsFormData>(key: K, val: NewsFormData[K]) =>
    setForm((f) => ({ ...f, [key]: val }));

  const handleTitle = (title: string) => {
    setForm((f) => ({
      ...f,
      title,
      slug: slugManual ? f.slug : slugify(title),
    }));
  };

  const handleFileUpload = async (file: File) => {
    if (!file) return;
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];
    if (!allowed.includes(file.type)) {
      setUploadError('Дозволені формати: JPG, PNG, WEBP, GIF, SVG');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Максимальний розмір файлу — 5 МБ');
      return;
    }
    setUploading(true);
    setUploadError(null);
    const ext = file.name.split('.').pop();
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error: uploadErr } = await supabase.storage
      .from('news-images')
      .upload(filename, file, { contentType: file.type, upsert: false });
    if (uploadErr) {
      setUploadError(uploadErr.message);
      setUploading(false);
      return;
    }
    const { data } = supabase.storage.from('news-images').getPublicUrl(filename);
    set('image_url', data.publicUrl);
    setImagePreview(true);
    setUploading(false);
  };

  const handleSave = async () => {
    if (!form.title.trim()) { setError('Заголовок обовязковий'); return; }
    if (!form.slug.trim()) { setError('Slug обовязковий'); return; }
    if (/^https?:\/\//i.test(form.slug)) { setError('Slug не може бути URL-посиланням — введіть короткий ідентифікатор, наприклад: moia-nova-stattia'); return; }
    if (/[?&#=+%\s]/.test(form.slug)) { setError('Slug містить неприпустимі символи (?, &, #, пробіли тощо)'); return; }
    if (!form.author.trim()) { setError("Вкажіть автора"); return; }
    setSaving(true);
    setError(null);
    try {
      await onSave({
        ...form,
        published_at: form.published_at
          ? new Date(form.published_at).toISOString()
          : new Date().toISOString(),
      });
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Помилка збереження');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-stretch sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-sm">
      <div className="w-full sm:max-w-4xl max-h-screen sm:max-h-[92vh] flex flex-col bg-[#0a1020] border border-sky-500/20 sm:rounded-2xl overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/8 flex-shrink-0">
          <div>
            <h2 className="text-lg font-bold text-white" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              {initial ? 'Редагувати новину' : 'Нова новина'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {initial ? `Редагування: ${initial.title}` : 'Заповніть поля нижче'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {initial && (
              <a
                href={`/news/${initial.slug}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 text-xs text-sky-400 hover:text-sky-300 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Переглянути
              </a>
            )}
            <button
              onClick={onClose}
              className="p-2 text-slate-500 hover:text-slate-300 rounded-lg hover:bg-white/5 transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-6">
            {error && (
              <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/25 text-red-400 rounded-xl px-4 py-3 text-sm">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-3">
                <label className="admin-label">Заголовок *</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => handleTitle(e.target.value)}
                  className="admin-input"
                  placeholder="Введіть заголовок новини"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="admin-label">
                  Slug *
                  <span className="ml-2 text-slate-600 font-normal normal-case">— URL: /news/{form.slug || 'slug'}</span>
                </label>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => { setSlugManual(true); set('slug', e.target.value); }}
                  className="admin-input font-mono text-sky-400"
                  placeholder="url-slug-novyny"
                />
              </div>

              <div>
                <label className="admin-label">Автор *</label>
                <input
                  type="text"
                  value={form.author}
                  onChange={(e) => set('author', e.target.value)}
                  className="admin-input"
                  placeholder="Ім'я автора"
                />
              </div>
            </div>

            <div>
              <label className="admin-label">Короткий опис</label>
              <textarea
                value={form.excerpt}
                onChange={(e) => set('excerpt', e.target.value)}
                rows={2}
                className="admin-input resize-none"
                placeholder="Відображається в списку новин та при шерингу"
              />
            </div>

            <div>
              <label className="admin-label">Повний текст</label>
              <RichTextEditor
                value={form.content}
                onChange={(v) => set('content', v)}
                placeholder="Почніть вводити текст статті..."
                minHeight={280}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="admin-label mb-0">Зображення</label>
                <div className="flex rounded-lg overflow-hidden border border-white/10 text-xs">
                  <button
                    type="button"
                    onClick={() => setImageTab('url')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 transition-colors ${imageTab === 'url' ? 'bg-sky-500/20 text-sky-300' : 'text-slate-500 hover:text-slate-300'}`}
                  >
                    <LinkIcon className="w-3 h-3" />
                    URL
                  </button>
                  <button
                    type="button"
                    onClick={() => setImageTab('upload')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 transition-colors ${imageTab === 'upload' ? 'bg-sky-500/20 text-sky-300' : 'text-slate-500 hover:text-slate-300'}`}
                  >
                    <Upload className="w-3 h-3" />
                    Файл
                  </button>
                </div>
              </div>

              {imageTab === 'url' ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={form.image_url}
                    onChange={(e) => { set('image_url', e.target.value); setImagePreview(false); }}
                    onBlur={() => setImagePreview(!!form.image_url)}
                    className="admin-input flex-1"
                    placeholder="https://images.pexels.com/photos/..."
                  />
                  {form.image_url && (
                    <button
                      type="button"
                      onClick={() => setImagePreview((v) => !v)}
                      className="px-3 py-2 text-xs text-sky-400 border border-sky-500/25 rounded-xl hover:bg-sky-500/10 transition-all flex-shrink-0"
                    >
                      {imagePreview ? 'Сховати' : 'Перегляд'}
                    </button>
                  )}
                </div>
              ) : (
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFileUpload(f); }}
                  />
                  <div
                    onClick={() => !uploading && fileInputRef.current?.click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files?.[0]; if (f) handleFileUpload(f); }}
                    className={`flex flex-col items-center justify-center gap-2 border-2 border-dashed rounded-xl px-6 py-8 transition-all cursor-pointer
                      ${uploading ? 'border-sky-500/40 bg-sky-500/5 cursor-wait' : 'border-white/10 hover:border-sky-500/40 hover:bg-sky-500/5'}`}
                  >
                    {uploading ? (
                      <>
                        <Loader2 className="w-7 h-7 text-sky-400 animate-spin" />
                        <span className="text-sm text-sky-400">Завантаження...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-7 h-7 text-slate-500" />
                        <span className="text-sm text-slate-400">Перетягніть файл або <span className="text-sky-400">оберіть</span></span>
                        <span className="text-xs text-slate-600">JPG, PNG, WEBP, GIF, SVG — до 5 МБ</span>
                      </>
                    )}
                  </div>
                  {uploadError && (
                    <p className="mt-2 text-xs text-red-400 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                      {uploadError}
                    </p>
                  )}
                </div>
              )}

              {imagePreview && form.image_url && (
                <div className="mt-3 rounded-xl overflow-hidden border border-white/8 h-44 relative group">
                  <img
                    src={form.image_url}
                    alt="Preview"
                    className="w-full h-full object-cover"
                    onError={() => setImagePreview(false)}
                  />
                  <button
                    type="button"
                    onClick={() => { set('image_url', ''); setImagePreview(false); }}
                    className="absolute top-2 right-2 p-1.5 bg-black/60 hover:bg-red-500/80 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="admin-label">Категорія</label>
                <select
                  value={form.category}
                  onChange={(e) => set('category', e.target.value)}
                  className="admin-input"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="admin-label">Дата публікації</label>
                <input
                  type="datetime-local"
                  value={form.published_at}
                  onChange={(e) => set('published_at', e.target.value)}
                  className="admin-input"
                />
              </div>

              <div>
                <label className="admin-label">Статус</label>
                <select
                  value={form.status}
                  onChange={(e) => set('status', e.target.value as 'published' | 'draft')}
                  className="admin-input"
                >
                  <option value="draft">Чернетка</option>
                  <option value="published">Опублікувати</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between px-6 py-4 border-t border-white/8 flex-shrink-0 bg-[#0a1020]">
          <div className="flex items-center gap-2">
            <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
              form.status === 'published'
                ? 'bg-emerald-500/15 text-emerald-400'
                : 'bg-slate-500/20 text-slate-400'
            }`}>
              {form.status === 'published' ? 'Буде опубліковано' : 'Чернетка'}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-5 py-2 rounded-xl text-sm font-medium text-slate-400 hover:text-slate-200 hover:bg-white/5 transition-all"
            >
              Скасувати
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 btn-tech-primary px-6 py-2 rounded-xl text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Збереження...' : 'Зберегти'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
