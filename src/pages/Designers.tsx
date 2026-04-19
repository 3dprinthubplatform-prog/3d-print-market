import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Filter, ChevronRight, Palette, Briefcase, Monitor, DollarSign } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Profile } from '../types/database';

const CITIES = [
  'Всі міста', 'Київ', 'Харків', 'Одеса', 'Дніпро', 'Львів', 'Запоріжжя',
  'Вінниця', 'Кривий Ріг', 'Миколаїв', 'Полтава', 'Чернігів', 'Черкаси',
  'Суми', 'Житомир', 'Хмельницький', 'Рівне', 'Івано-Франківськ', 'Луцьк',
  'Ужгород', 'Тернопіль', 'Чернівці', 'Кропивницький', 'Інше',
];

function DesignerCard({ designer }: { designer: Profile }) {
  const initials = designer.full_name.charAt(0).toUpperCase();
  const specializations = designer.specialization ?? [];
  const tools = designer.software_tools ?? [];

  return (
    <div className="tech-card rounded-2xl p-6 flex flex-col gap-4 group transition-all hover:border-rose-500/20">
      <div className="flex items-start gap-4">
        <div className="relative flex-shrink-0">
          {designer.avatar_url ? (
            <img
              src={designer.avatar_url}
              alt={designer.full_name}
              className="w-14 h-14 rounded-2xl object-cover"
            />
          ) : (
            <div className="w-14 h-14 bg-gradient-to-br from-rose-500 to-pink-400 rounded-2xl flex items-center justify-center text-white text-xl font-bold">
              {initials}
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="text-white font-bold text-base truncate mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            {designer.full_name}
          </h3>

          <div className="flex flex-wrap items-center gap-3">
            {designer.city && (
              <span className="flex items-center gap-1 text-xs text-slate-500">
                <MapPin className="w-3 h-3" />
                {designer.city}
              </span>
            )}
            {designer.experience_years != null && designer.experience_years > 0 && (
              <span className="flex items-center gap-1 text-xs text-slate-500">
                <Briefcase className="w-3 h-3" />
                {designer.experience_years} {designer.experience_years === 1 ? 'рік' : designer.experience_years < 5 ? 'роки' : 'років'}
              </span>
            )}
            {designer.designer_price != null && (
              <span className="flex items-center gap-1 text-xs text-rose-400 font-semibold">
                <DollarSign className="w-3 h-3" />
                від {designer.designer_price} грн
              </span>
            )}
          </div>
        </div>
      </div>

      {(designer.designer_bio || designer.bio) && (
        <p className="text-slate-400 text-sm leading-relaxed line-clamp-2">
          {designer.designer_bio || designer.bio}
        </p>
      )}

      {specializations.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {specializations.slice(0, 4).map((s) => (
            <span key={s} className="px-2 py-0.5 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium">
              {s}
            </span>
          ))}
          {specializations.length > 4 && (
            <span className="px-2 py-0.5 rounded-full bg-white/5 text-slate-500 text-xs">
              +{specializations.length - 4}
            </span>
          )}
        </div>
      )}

      {tools.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {tools.slice(0, 4).map((t) => (
            <span key={t} className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-500/8 border border-sky-500/15 text-sky-400/80 text-xs">
              <Monitor className="w-2.5 h-2.5" />
              {t}
            </span>
          ))}
          {tools.length > 4 && (
            <span className="px-2 py-0.5 rounded-full bg-white/5 text-slate-500 text-xs">
              +{tools.length - 4}
            </span>
          )}
        </div>
      )}

      <div className="flex items-center justify-between pt-2 border-t border-rose-500/10 mt-auto">
        <span className="text-xs text-slate-600">Дизайнер</span>
        <Link
          to={`/designer/${designer.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-400 hover:text-rose-300 group-hover:gap-2.5 transition-all"
        >
          Переглянути профіль
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}

export default function Designers() {
  const [designers, setDesigners] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [cityFilter, setCityFilter] = useState('Всі міста');
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState<'newest' | 'experience' | 'price'>('newest');

  useEffect(() => { loadDesigners(); }, []);

  const loadDesigners = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_type', 'designer')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setDesigners(data ?? []);
    } catch (err) {
      console.error('Error loading designers:', err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = designers
    .filter((d) => {
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        d.full_name.toLowerCase().includes(q) ||
        (d.designer_bio ?? d.bio ?? '').toLowerCase().includes(q) ||
        (d.city ?? '').toLowerCase().includes(q) ||
        (d.specialization ?? []).some((s) => s.toLowerCase().includes(q));
      const matchCity = cityFilter === 'Всі міста' || d.city === cityFilter;
      return matchSearch && matchCity;
    })
    .sort((a, b) => {
      if (sortBy === 'experience') return (b.experience_years ?? 0) - (a.experience_years ?? 0);
      if (sortBy === 'price') return (a.designer_price ?? 0) - (b.designer_price ?? 0);
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

  return (
    <div className="min-h-screen bg-[#070b14]">
      <div className="relative flex items-end border-b border-rose-500/10 pt-32 pb-0">
        <div className="absolute inset-0 bg-gradient-to-b from-rose-950/20 via-black/60 to-[#070b14]" />
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/3 left-1/4 w-96 h-96 bg-rose-500/5 rounded-full blur-3xl" />
          <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-pink-500/5 rounded-full blur-3xl" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 w-full">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-rose-500/15 border border-rose-500/25 text-rose-400 text-xs font-semibold mb-4">
            <Palette className="w-3.5 h-3.5" />
            3D-моделювання та дизайн
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-3" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Дизайнери
          </h1>
          <p className="text-slate-400 text-lg max-w-xl">
            Знайдіть талановитого дизайнера для моделювання та підготовки файлів до 3D-друку
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Пошук за ім'ям, спеціалізацією або містом..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-rose-500/20 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-rose-500/40 focus:ring-1 focus:ring-rose-500/20 text-sm transition-all"
            />
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all flex-shrink-0 ${
                showFilters
                  ? 'bg-rose-500/15 border-rose-500/40 text-rose-400'
                  : 'bg-white/5 border-rose-500/15 text-slate-400 hover:text-white hover:border-rose-500/25'
              }`}
            >
              <Filter className="w-4 h-4" />
              Фільтри
            </button>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="flex-1 px-4 py-2.5 bg-white/5 border border-rose-500/15 rounded-xl text-slate-300 text-sm focus:outline-none focus:border-rose-500/40 transition-all"
            >
              <option value="newest" className="bg-[#0d1424]">Нові спочатку</option>
              <option value="experience" className="bg-[#0d1424]">За досвідом</option>
              <option value="price" className="bg-[#0d1424]">За ціною</option>
            </select>
          </div>
        </div>

        {showFilters && (
          <div className="flex flex-col sm:flex-row gap-3 mb-6 p-4 bg-white/3 border border-rose-500/10 rounded-xl">
            <div className="flex-1">
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Місто</label>
              <select
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                className="w-full px-3 py-2 bg-white/5 border border-rose-500/15 rounded-lg text-slate-300 text-sm focus:outline-none focus:border-rose-500/40 transition-all"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c} className="bg-[#0d1424]">{c}</option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <button
                onClick={() => { setCityFilter('Всі міста'); setSearch(''); }}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-rose-500/10 text-slate-400 hover:text-white rounded-lg text-sm transition-all"
              >
                Скинути
              </button>
            </div>
          </div>
        )}

        {loading ? (
          <div className="text-center py-24">
            <div className="w-8 h-8 border-2 border-rose-500/30 border-t-rose-400 rounded-full animate-spin mx-auto mb-4" />
            <p className="text-slate-500">Завантаження дизайнерів...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24">
            <div className="w-16 h-16 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Palette className="w-8 h-8 text-rose-500/50" />
            </div>
            <p className="text-slate-400 text-lg mb-2">Дизайнерів не знайдено</p>
            <p className="text-slate-600 text-sm">Спробуйте змінити параметри пошуку або фільтри</p>
          </div>
        ) : (
          <>
            <p className="text-slate-500 text-sm mb-5">
              Знайдено <span className="text-slate-300 font-medium">{filtered.length}</span> дизайнерів
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((designer) => (
                <DesignerCard key={designer.id} designer={designer} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
