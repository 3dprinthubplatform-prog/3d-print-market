import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Trash2, FileCode, Upload, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { Order } from '../types/database';

const MATERIALS = ['PLA', 'ABS', 'PETG', 'TPU', 'Nylon', 'Інший'];

export default function EditOrder() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [uploadingFiles, setUploadingFiles] = useState(false);

  const [form, setForm] = useState({
    title: '',
    description: '',
    material: 'PLA',
    color: '',
    quantity: '1',
    city: '',
    budget: '',
    deadline: '',
    delivery_type: 'both' as 'delivery' | 'pickup' | 'both',
    files: [] as string[],
  });

  useEffect(() => {
    if (id && !authLoading) loadOrder();
  }, [id, authLoading]);

  const loadOrder = async () => {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('id', id)
        .single();
      if (error) throw error;
      if (data.customer_id !== user?.id) {
        navigate('/customer-dashboard');
        return;
      }
      if (data.status !== 'open') {
        alert('Редагування доступне тільки для відкритих замовлень');
        navigate('/customer-dashboard');
        return;
      }
      setOrder(data);
      setForm({
        title: data.title,
        description: data.description,
        material: data.material,
        color: data.color,
        quantity: String(data.quantity),
        city: data.city,
        budget: String(data.budget),
        deadline: data.deadline.split('T')[0],
        delivery_type: data.delivery_type,
        files: data.files || [],
      });
    } catch (err) {
      console.error(err);
      navigate('/customer-dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setNewFiles((prev) => [...prev, ...Array.from(e.target.files!)]);
    }
  };

  const removeExistingFile = (url: string) => {
    setForm((prev) => ({ ...prev, files: prev.files.filter((f) => f !== url) }));
  };

  const removeNewFile = (index: number) => {
    setNewFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const uploadNewFiles = async (): Promise<string[]> => {
    if (newFiles.length === 0) return [];
    setUploadingFiles(true);
    const urls: string[] = [];
    try {
      for (const file of newFiles) {
        const ext = file.name.split('.').pop();
        const path = `${user!.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.${ext}`;
        const { error } = await supabase.storage.from('order-files').upload(path, file);
        if (error) throw error;
        const { data } = supabase.storage.from('order-files').getPublicUrl(path);
        urls.push(data.publicUrl);
      }
    } finally {
      setUploadingFiles(false);
    }
    return urls;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const uploadedUrls = await uploadNewFiles();
      const allFiles = [...form.files, ...uploadedUrls];
      const { error } = await supabase
        .from('orders')
        .update({
          title: form.title,
          description: form.description,
          material: form.material,
          color: form.color,
          quantity: Number(form.quantity),
          city: form.city,
          budget: Number(form.budget),
          deadline: form.deadline,
          delivery_type: form.delivery_type,
          files: allFiles.length > 0 ? allFiles : null,
        })
        .eq('id', id);
      if (error) throw error;
      navigate('/customer-dashboard');
    } catch (err: any) {
      alert('Помилка збереження: ' + (err.message || err));
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = async () => {
    if (!confirm('Скасувати замовлення? Цю дію не можна відмінити.')) return;
    setCancelling(true);
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: 'cancelled' })
        .eq('id', id);
      if (error) throw error;
      navigate('/customer-dashboard');
    } catch (err: any) {
      alert('Помилка: ' + (err.message || err));
    } finally {
      setCancelling(false);
    }
  };

  const inputCls = "w-full px-4 py-3 bg-white/5 border border-sky-500/20 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-sky-500/50 focus:ring-1 focus:ring-sky-500/30 transition-all text-sm";
  const labelCls = "block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2";
  const selectCls = "w-full px-4 py-3 bg-[#0a1020] border border-sky-500/20 rounded-xl text-white focus:outline-none focus:border-sky-500/50 focus:ring-1 focus:ring-sky-500/30 transition-all text-sm";

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070b14] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-sky-500/30 border-t-sky-400 rounded-full animate-spin" />
      </div>
    );
  }

  if (!order) return null;

  return (
    <div className="min-h-screen bg-[#070b14] py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-slate-500 hover:text-sky-300 text-sm font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Назад
          </button>
          <button
            onClick={handleCancel}
            disabled={cancelling}
            className="flex items-center gap-2 text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 hover:border-red-500/35 px-4 py-2 rounded-xl text-sm font-medium transition-all disabled:opacity-50"
          >
            <Trash2 className="w-4 h-4" />
            {cancelling ? 'Скасування...' : 'Скасувати замовлення'}
          </button>
        </div>

        <div className="tech-card rounded-2xl overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-sky-500 to-cyan-400" />
          <div className="p-4 sm:p-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2" style={{fontFamily: "'Space Grotesk', sans-serif"}}>
              Редагувати замовлення
            </h1>
            <p className="text-slate-400 mb-8 text-sm">Внесіть зміни та збережіть замовлення</p>

            <form onSubmit={handleSave} className="space-y-6">
              <div>
                <label className={labelCls}>Назва замовлення *</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                  className={inputCls}
                  placeholder="Наприклад: Корпус для Arduino"
                />
              </div>

              <div>
                <label className={labelCls}>Опис *</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  required
                  rows={5}
                  className={inputCls}
                  placeholder="Детально опишіть що потрібно надрукувати..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className={labelCls}>Матеріал *</label>
                  <select
                    value={form.material}
                    onChange={(e) => setForm({ ...form, material: e.target.value })}
                    required
                    className={selectCls}
                  >
                    {MATERIALS.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Колір *</label>
                  <input
                    type="text"
                    value={form.color}
                    onChange={(e) => setForm({ ...form, color: e.target.value })}
                    required
                    className={inputCls}
                    placeholder="Чорний"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className={labelCls}>Кількість *</label>
                  <input
                    type="number"
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                    required
                    min="1"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Місто *</label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    required
                    className={inputCls}
                    placeholder="Київ"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className={labelCls}>Бюджет (грн) *</label>
                  <input
                    type="number"
                    value={form.budget}
                    onChange={(e) => setForm({ ...form, budget: e.target.value })}
                    required
                    min="1"
                    className={inputCls}
                    placeholder="300"
                  />
                </div>
                <div>
                  <label className={labelCls}>Дедлайн *</label>
                  <input
                    type="date"
                    value={form.deadline}
                    onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                    required
                    min={new Date().toISOString().split('T')[0]}
                    className={selectCls}
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>Доставка *</label>
                <div className="flex flex-col sm:flex-row gap-3 mt-1">
                  {[
                    { value: 'delivery', label: 'Тільки доставка' },
                    { value: 'pickup', label: 'Тільки самовивіз' },
                    { value: 'both', label: 'Обидва варіанти' },
                  ].map(({ value, label }) => (
                    <label
                      key={value}
                      className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border cursor-pointer transition-all flex-1 ${
                        form.delivery_type === value
                          ? 'border-sky-500/40 bg-sky-500/10 text-sky-300'
                          : 'border-sky-500/15 bg-white/3 text-slate-400 hover:border-sky-500/25'
                      }`}
                    >
                      <input
                        type="radio"
                        name="delivery_type"
                        value={value}
                        checked={form.delivery_type === value as any}
                        onChange={(e) => setForm({ ...form, delivery_type: e.target.value as any })}
                        className="w-4 h-4 accent-sky-400"
                      />
                      <span className="text-sm font-medium">{label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className={labelCls}>Файли</label>
                {form.files.length > 0 && (
                  <div className="mb-3 space-y-2">
                    <p className="text-xs text-slate-600 mb-1">Поточні файли:</p>
                    {form.files.map((url, i) => (
                      <div key={i} className="flex items-center justify-between bg-sky-500/10 border border-sky-500/20 px-4 py-2.5 rounded-xl">
                        <div className="flex items-center gap-2 min-w-0">
                          <FileCode className="w-4 h-4 text-sky-400 flex-shrink-0" />
                          <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-sky-300 hover:text-sky-200 truncate"
                          >
                            Файл {i + 1}
                          </a>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeExistingFile(url)}
                          className="text-slate-500 hover:text-red-400 transition-colors flex-shrink-0 ml-3"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="border-2 border-dashed border-sky-500/20 rounded-xl p-6 text-center hover:border-sky-500/40 transition-colors">
                  <Upload className="w-8 h-8 mx-auto text-sky-400/40 mb-2" />
                  <label className="cursor-pointer">
                    <span className="text-sky-400 hover:text-sky-300 font-medium text-sm transition-colors">
                      Додати файли
                    </span>
                    <input
                      type="file"
                      multiple
                      onChange={handleFileChange}
                      className="hidden"
                      accept=".stl,.obj,.3mf,.gcode"
                    />
                  </label>
                  <p className="text-xs text-slate-600 mt-1">STL, OBJ, 3MF, GCODE</p>
                </div>

                {newFiles.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {newFiles.map((file, i) => (
                      <div key={i} className="flex items-center justify-between bg-emerald-500/10 border border-emerald-500/20 px-4 py-2.5 rounded-xl">
                        <div className="flex items-center gap-2 min-w-0">
                          <FileCode className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                          <span className="text-sm text-emerald-300 truncate">{file.name}</span>
                          <span className="text-xs text-emerald-600 flex-shrink-0">новий</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeNewFile(i)}
                          className="text-slate-500 hover:text-red-400 transition-colors flex-shrink-0 ml-3"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-sky-500/10">
                <button
                  type="submit"
                  disabled={saving || uploadingFiles}
                  className="flex-1 btn-tech-accent py-4 rounded-xl text-base disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {uploadingFiles ? 'Завантаження файлів...' : saving ? 'Збереження...' : 'Зберегти зміни'}
                </button>
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  className="flex-1 sm:flex-none px-8 py-4 rounded-xl text-sm font-medium text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 border border-sky-500/10 hover:border-sky-500/20 transition-all"
                >
                  Скасувати
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
