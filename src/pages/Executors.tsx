import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Star, MapPin, Printer, Filter, Award, ChevronRight, Users } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Profile } from '../types/database';

const CITIES = [
  'Всі міста', 'Київ', 'Харків', 'Одеса', 'Дніпро', 'Львів', 'Запоріжжя',
  'Вінниця', 'Кривий Ріг', 'Миколаїв', 'Полтава', 'Чернігів', 'Черкаси',
  'Суми', 'Житомир', 'Хмельницький', 'Рівне', 'Івано-Франківськ', 'Луцьк',
  'Ужгород', 'Тернопіль', 'Чернівці', 'Кропивницький', 'Інше',
];

const MATERIALS = ['Всі матеріали', 'PLA', 'ABS', 'PETG', 'TPU', 'Nylon', 'ASA', 'HIPS', 'Resin'];

const levelBadge = (level: string) => {
  if (level === 'Топ') return 'bg-gradient-to-r from-amber-400 to-orange-500 text-white';
  if (level === 'Досвідчений') return 'bg-gradient-to-r from-sky-400 to-cyan-500 text-white';
  return 'bg-white/10 text-slate-400';
};

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          className={`w-3.5 h-3.5 ${s <= Math.round(rating) ? 'text-amber-400 fill-amber-400' : 'text-slate-600'}`}
        />
      ))}
      <span className="text-xs text-slate-400 ml-1">{rating.toFixed(1)}</span>
    </div>
  );
}

function ExecutorCard({ executor }: { executor: Profile }) {
  const initials = executor.full_name.charAt(0).toUpperCase();
  const materials = executor.supported_materials ?? executor.materials ?? [];
  const printerCount = executor.printer_count ?? 0;

  return (
    <div className="tech-card rounded-2xl p-6 flex flex-col gap-4 group">
      <div className="flex items-start gap-4">
        <div className="relative flex-shrink-0">
          {executor.avatar_url ? (
            <img
              src={executor.avatar_url}
              alt={executor.full_name}
              className="w-14 h-14 rounded-2xl object-cover"
            />
          ) : (
            <div className="w-14 h-14 bg-gradient-to-br from-sky-500 to-cyan-400 rounded-2xl flex items-center justify-center text-white text-xl font-bold">
              {initials}
            </div>
          )}
          {executor.early_access && (
            <div className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-amber-400 rounded-full flex items-center justify-center" title="Ранній учасник">
              <Award className="w-3 h-3 text-amber-900" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <h3 className="text-white font-bold text-base truncate" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              {executor.full_name}
            </h3>
            {executor.executor_level && executor.executor_level !== 'Новачок' && (
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${levelBadge(executor.executor_level)}`}>
                {executor.executor_level}
              </span>
            )}
          </div>
          <StarRating rating={executor.rating ?? 0} />
          <div className="flex items-center gap-1 mt-1.5">
            {executor.city && (
              <span className="flex items-center gap-1 text-xs text-slate-500">
                <MapPin className="w-3 h-3" />
                {executor.city}
              </span>
            )}
            {printerCount > 0 && (
              <span className="flex items-center gap-1 text-xs text-slate-500 ml-2">
                <Printer className="w-3 h-3" />
                {printerCount} {printerCount === 1 ? 'принтер' : printerCount < 5 ? 'принтери' : 'принтерів'}
              </span>
            )}
          </div>
        </div>
      </div>

      {executor.bio && (
        <p className="text-slate-400 text-sm leading-relaxed line-clamp-2">{executor.bio}</p>
      )}

      {materials.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {materials.slice(0, 5).map((m) => (
            <span key={m} className="px-2 py-0.5 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-400 text-xs font-medium">
              {m}
            </span>
          ))}
          {materials.length > 5 && (
            <span className="px-2 py-0.5 rounded-full bg-white/5 text-slate-500 text-xs">
              +{materials.length - 5}
            </span>
          )}
        </div>
      )}

      <div className="flex items-center justify-between pt-2 border-t border-sky-500/10 mt-auto">
        <span className="text-xs text-slate-600">
          {executor.completed_orders_count ?? 0} виконаних замовлень
        </span>
        <Link
          to={`/performer/${executor.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400 hover:text-sky-300 group-hover:gap-2.5 transition-all"
        >
          Переглянути профіль
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}

export default function Executors() {
  const [executors, setExecutors] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [cityFilter, setCityFilter] = useState('Всі міста');
  const [materialFilter, setMaterialFilter] = useState('Всі матеріали');
  const [sortBy, setSortBy] = useState<'rating' | 'orders' | 'newest'>('rating');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => { loadExecutors(); }, []);

  const loadExecutors = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .or("user_type.in.(executor,both),active_role.eq.executor")
        .order('rating', { ascending: false });
      if (error) throw error;
      setExecutors(data ?? []);
    } catch (err) {
      console.error('Error loading executors:', err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = executors
    .filter((e) => {
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        e.full_name.toLowerCase().includes(q) ||
        (e.bio ?? '').toLowerCase().includes(q) ||
        (e.city ?? '').toLowerCase().includes(q);
      const matchCity = cityFilter === 'Всі міста' || e.city === cityFilter;
      const mats = e.supported_materials ?? e.materials ?? [];
      const matchMaterial = materialFilter === 'Всі матеріали' || mats.includes(materialFilter);
      return matchSearch && matchCity && matchMaterial;
    })
    .sort((a, b) => {
      if (sortBy === 'rating') return (b.rating ?? 0) - (a.rating ?? 0);
      if (sortBy === 'orders') return (b.completed_orders_count ?? 0) - (a.completed_orders_count ?? 0);
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

  return (
    <div className="min-h-screen bg-[#070b14]">
      <div
        className="relative flex items-end border-b border-sky-500/10 pt-32 pb-0"
        style={{
          backgroundImage: "url('/завантаження_(1) copy.png')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/40 to-[#070b14]" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 w-full">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-sky-500/15 border border-sky-500/25 text-sky-400 text-xs font-semibold mb-4">
            <Users className="w-3.5 h-3.5" />
            Майстри 3D-друку
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-3" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Виконавці
          </h1>
          <p className="text-slate-400 text-lg max-w-xl">
            Знайдіть досвідченого майстра для вашого проєкту 3D-друку
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Пошук за ім'ям, містом або описом..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-sky-500/20 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-sky-500/50 focus:ring-1 focus:ring-sky-500/30 text-sm transition-all"
            />
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all flex-shrink-0 ${
                showFilters
                  ? 'bg-sky-500/15 border-sky-500/40 text-sky-400'
                  : 'bg-white/5 border-sky-500/20 text-slate-400 hover:text-white hover:border-sky-500/30'
              }`}
            >
              <Filter className="w-4 h-4" />
              Фільтри
            </button>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="flex-1 px-4 py-2.5 bg-white/5 border border-sky-500/20 rounded-xl text-slate-300 text-sm focus:outline-none focus:border-sky-500/50 transition-all"
            >
              <option value="rating" className="bg-[#0d1424]">За рейтингом</option>
              <option value="orders" className="bg-[#0d1424]">За кількістю замовлень</option>
              <option value="newest" className="bg-[#0d1424]">Нові спочатку</option>
            </select>
          </div>
        </div>

        {showFilters && (
          <div className="flex flex-col sm:flex-row gap-3 mb-6 p-4 bg-white/3 border border-sky-500/10 rounded-xl">
            <div className="flex-1">
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Місто</label>
              <select
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                className="w-full px-3 py-2 bg-white/5 border border-sky-500/20 rounded-lg text-slate-300 text-sm focus:outline-none focus:border-sky-500/50 transition-all"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c} className="bg-[#0d1424]">{c}</option>
                ))}
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Матеріал</label>
              <select
                value={materialFilter}
                onChange={(e) => setMaterialFilter(e.target.value)}
                className="w-full px-3 py-2 bg-white/5 border border-sky-500/20 rounded-lg text-slate-300 text-sm focus:outline-none focus:border-sky-500/50 transition-all"
              >
                {MATERIALS.map((m) => (
                  <option key={m} value={m} className="bg-[#0d1424]">{m}</option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <button
                onClick={() => { setCityFilter('Всі міста'); setMaterialFilter('Всі матеріали'); setSearch(''); }}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-sky-500/15 text-slate-400 hover:text-white rounded-lg text-sm transition-all"
              >
                Скинути
              </button>
            </div>
          </div>
        )}

        {loading ? (
          <div className="text-center py-24">
            <div className="w-8 h-8 border-2 border-sky-500/30 border-t-sky-400 rounded-full animate-spin mx-auto mb-4" />
            <p className="text-slate-500">Завантаження виконавців...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24">
            <div className="w-16 h-16 bg-sky-500/10 border border-sky-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 text-sky-500/50" />
            </div>
            <p className="text-slate-400 text-lg mb-2">Виконавців не знайдено</p>
            <p className="text-slate-600 text-sm">Спробуйте змінити параметри пошуку або фільтри</p>
          </div>
        ) : (
          <>
            <p className="text-slate-500 text-sm mb-5">
              Знайдено <span className="text-slate-300 font-medium">{filtered.length}</span> виконавців
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((executor) => (
                <ExecutorCard key={executor.id} executor={executor} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
