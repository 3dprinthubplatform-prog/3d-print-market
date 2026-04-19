import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload, X, FileCode } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';

export default function CreateOrder() {
  const navigate = useNavigate();
  const { user, profile, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(false);
  const [uploadingFiles, setUploadingFiles] = useState(false);
  const [files, setFiles] = useState<File[]>([]);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    material: 'PLA',
    color: '',
    quantity: '1',
    city: profile?.city || '',
    budget: '',
    deadline: '',
    delivery_type: 'both' as 'delivery' | 'pickup' | 'both',
  });

  const inputCls = "w-full px-4 py-3 bg-white/5 border border-sky-500/20 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-sky-500/50 focus:ring-1 focus:ring-sky-500/30 transition-all text-sm";
  const labelCls = "block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2";
  const selectCls = "w-full px-4 py-3 bg-[#0a1020] border border-sky-500/20 rounded-xl text-white focus:outline-none focus:border-sky-500/50 focus:ring-1 focus:ring-sky-500/30 transition-all text-sm";

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#070b14] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-sky-500/30 border-t-sky-400 rounded-full animate-spin" />
      </div>
    );
  }

  if (!user || profile?.user_type !== 'customer') {
    return (
      <div className="min-h-screen bg-[#070b14] flex items-center justify-center">
        <div className="text-center px-4">
          <p className="text-slate-400 mb-6 text-lg">
            Будь ласка, увійдіть як замовник, щоб створити замовлення
          </p>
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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setFiles([...files, ...newFiles]);
    }
  };

  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const uploadFiles = async (): Promise<string[]> => {
    if (files.length === 0) return [];
    setUploadingFiles(true);
    const uploadedUrls: string[] = [];
    try {
      for (const file of files) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${user!.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
        const { error: uploadError } = await supabase.storage.from('order-files').upload(fileName, file);
        if (uploadError) throw uploadError;
        const { data: { publicUrl } } = supabase.storage.from('order-files').getPublicUrl(fileName);
        uploadedUrls.push(publicUrl);
      }
      return uploadedUrls;
    } catch (error) {
      console.error('Error uploading files:', error);
      throw error;
    } finally {
      setUploadingFiles(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const fileUrls = await uploadFiles();
      const { error } = await supabase.from('orders').insert({
        customer_id: user!.id,
        title: formData.title,
        description: formData.description,
        material: formData.material,
        color: formData.color,
        quantity: Number(formData.quantity),
        city: formData.city,
        budget: Number(formData.budget),
        deadline: formData.deadline,
        delivery_type: formData.delivery_type,
        files: fileUrls.length > 0 ? fileUrls : null,
      });
      if (error) throw error;
      navigate('/customer-dashboard');
    } catch (error: any) {
      console.error('Error creating order:', error);
      alert('Помилка при створенні замовлення: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="min-h-screen bg-[#070b14] py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-500 hover:text-sky-300 mb-8 text-sm font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Назад
        </button>

        <div className="tech-card rounded-2xl overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-sky-500 to-cyan-400" />
          <div className="p-4 sm:p-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2" style={{fontFamily: "'Space Grotesk', sans-serif"}}>
              Створити замовлення
            </h1>
            <p className="text-slate-400 mb-8 text-sm">
              Заповніть форму, і виконавці почнуть надсилати пропозиції
            </p>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className={labelCls}>Назва замовлення *</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  className={inputCls}
                  placeholder="Наприклад: Корпус для Arduino"
                />
              </div>

              <div>
                <label className={labelCls}>Опис *</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  required
                  rows={5}
                  className={inputCls}
                  placeholder="Детально опишіть що потрібно надрукувати, розміри, особливості..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className={labelCls}>Матеріал *</label>
                  <select name="material" value={formData.material} onChange={handleChange} required className={selectCls}>
                    {['PLA', 'ABS', 'PETG', 'TPU', 'Nylon', 'Інший'].map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Колір *</label>
                  <input type="text" name="color" value={formData.color} onChange={handleChange} required className={inputCls} placeholder="Наприклад: Чорний" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className={labelCls}>Кількість *</label>
                  <input type="number" name="quantity" value={formData.quantity} onChange={handleChange} required min="1" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Місто *</label>
                  <input type="text" name="city" value={formData.city} onChange={handleChange} required className={inputCls} placeholder="Наприклад: Київ" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className={labelCls}>Бюджет (грн) *</label>
                  <input type="number" name="budget" value={formData.budget} onChange={handleChange} required min="1" className={inputCls} placeholder="300" />
                </div>
                <div>
                  <label className={labelCls}>Дедлайн *</label>
                  <input
                    type="date"
                    name="deadline"
                    value={formData.deadline}
                    onChange={handleChange}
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
                        formData.delivery_type === value
                          ? 'border-sky-500/40 bg-sky-500/10 text-sky-300'
                          : 'border-sky-500/15 bg-white/3 text-slate-400 hover:border-sky-500/25'
                      }`}
                    >
                      <input
                        type="radio"
                        name="delivery_type"
                        value={value}
                        checked={formData.delivery_type === value as any}
                        onChange={handleChange}
                        className="w-4 h-4 accent-sky-400"
                      />
                      <span className="text-sm font-medium">{label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className={labelCls}>Файли (STL, OBJ, 3MF тощо)</label>
                <div className="border-2 border-dashed border-sky-500/20 rounded-xl p-8 text-center hover:border-sky-500/40 transition-colors">
                  <Upload className="w-10 h-10 mx-auto text-sky-400/40 mb-3" />
                  <label className="cursor-pointer">
                    <span className="text-sky-400 hover:text-sky-300 font-medium text-sm transition-colors">
                      Оберіть файли
                    </span>
                    <input type="file" multiple onChange={handleFileChange} className="hidden" accept=".stl,.obj,.3mf,.gcode" />
                  </label>
                  <p className="text-xs text-slate-600 mt-1">або перетягніть їх сюди</p>
                </div>
                {files.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {files.map((file, index) => (
                      <div key={index} className="flex items-center justify-between bg-sky-500/10 border border-sky-500/20 px-4 py-2.5 rounded-xl">
                        <div className="flex items-center gap-2 min-w-0">
                          <FileCode className="w-4 h-4 text-sky-400 flex-shrink-0" />
                          <span className="text-sm text-sky-300 truncate">{file.name}</span>
                        </div>
                        <button type="button" onClick={() => removeFile(index)} className="text-slate-500 hover:text-red-400 transition-colors flex-shrink-0 ml-3">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-sky-500/10">
                <div className="bg-amber-500/8 border border-amber-500/20 rounded-xl p-4 mb-5">
                  <p className="text-sm text-amber-400/80">
                    <strong className="text-amber-400">Важливо:</strong> платформа не виступає посередником у фінансових операціях. Домовленості та оплата відбуваються безпосередньо між користувачами.
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={loading || uploadingFiles}
                  className="w-full btn-tech-accent py-5 rounded-xl text-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {uploadingFiles ? 'Завантаження файлів...' : loading ? 'Створення замовлення...' : 'Опублікувати замовлення'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
