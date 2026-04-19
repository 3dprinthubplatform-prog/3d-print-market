import { Link } from 'react-router-dom';
import { MapPin, Zap, Search, Users } from 'lucide-react';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

interface CityEntry {
  key: string;
  name: string;
  region: string;
}

const cities: CityEntry[] = [
  { key: 'kyiv', name: 'Київ', region: 'Київська область' },
  { key: 'kharkiv', name: 'Харків', region: 'Харківська область' },
  { key: 'odesa', name: 'Одеса', region: 'Одеська область' },
  { key: 'dnipro', name: 'Дніпро', region: 'Дніпропетровська область' },
  { key: 'zaporizhzhia', name: 'Запоріжжя', region: 'Запорізька область' },
  { key: 'lviv', name: 'Львів', region: 'Львівська область' },
  { key: 'vinnytsia', name: 'Вінниця', region: 'Вінницька область' },
  { key: 'poltava', name: 'Полтава', region: 'Полтавська область' },
  { key: 'chernihiv', name: 'Чернігів', region: 'Чернігівська область' },
  { key: 'sumy', name: 'Суми', region: 'Сумська область' },
  { key: 'zhytomyr', name: 'Житомир', region: 'Житомирська область' },
  { key: 'rivne', name: 'Рівне', region: 'Рівненська область' },
  { key: 'ivano-frankivsk', name: 'Івано-Франківськ', region: 'Івано-Франківська область' },
  { key: 'ternopil', name: 'Тернопіль', region: 'Тернопільська область' },
  { key: 'lutsk', name: 'Луцьк', region: 'Волинська область' },
  { key: 'cherkasy', name: 'Черкаси', region: 'Черкаська область' },
  { key: 'khmelnytskyi', name: 'Хмельницький', region: 'Хмельницька область' },
  { key: 'kropyvnytskyi', name: 'Кропивницький', region: 'Кіровоградська область' },
  { key: 'mykolaiv', name: 'Миколаїв', region: 'Миколаївська область' },
  { key: 'uzhhorod', name: 'Ужгород', region: 'Закарпатська область' },
  { key: 'kherson', name: 'Херсон', region: 'Херсонська область' },
  { key: 'chernivtsi', name: 'Чернівці', region: 'Чернівецька область' },
];

const CITY_NAME_MAP: Record<string, string> = {
  kyiv: 'Київ',
  kharkiv: 'Харків',
  odesa: 'Одеса',
  dnipro: 'Дніпро',
  zaporizhzhia: 'Запоріжжя',
  lviv: 'Львів',
  vinnytsia: 'Вінниця',
  poltava: 'Полтава',
  chernihiv: 'Чернігів',
  sumy: 'Суми',
  zhytomyr: 'Житомир',
  rivne: 'Рівне',
  'ivano-frankivsk': 'Івано-Франківськ',
  ternopil: 'Тернопіль',
  lutsk: 'Луцьк',
  cherkasy: 'Черкаси',
  khmelnytskyi: 'Хмельницький',
  kropyvnytskyi: 'Кропивницький',
  mykolaiv: 'Миколаїв',
  uzhhorod: 'Ужгород',
  kherson: 'Херсон',
  chernivtsi: 'Чернівці',
};

export default function Cities() {
  const [search, setSearch] = useState('');
  const [executorCounts, setExecutorCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCounts() {
      const { data, error } = await supabase
        .from('profiles')
        .select('city')
        .or('user_type.eq.executor,user_type.eq.both');

      if (!error && data) {
        const counts: Record<string, number> = {};
        data.forEach(({ city }) => {
          if (city) {
            const key = Object.entries(CITY_NAME_MAP).find(([, name]) => name === city)?.[0];
            if (key) {
              counts[key] = (counts[key] || 0) + 1;
            }
          }
        });
        setExecutorCounts(counts);
      }
      setLoading(false);
    }

    fetchCounts();
  }, []);

  const filtered = cities.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.region.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#070b14]">
      <section className="relative py-20 border-b border-sky-500/10 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(14,165,233,0.12)_0%,transparent_60%)]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-sky-500/15 border border-sky-500/25 rounded-2xl mb-6 shadow-[0_0_25px_rgba(56,189,248,0.2)]">
            <MapPin className="w-8 h-8 text-sky-400" />
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            3D друк по всій Україні
          </h1>
          <p className="text-lg text-slate-400 mb-10 max-w-2xl mx-auto">
            Знайдіть виконавців 3D друку у вашому місті. Охоплюємо всі регіони України.
          </p>

          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Пошук міста або регіону..."
              className="w-full pl-12 pr-4 py-3.5 bg-white/5 border border-sky-500/20 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-sky-500/50 focus:ring-1 focus:ring-sky-500/30 transition-all"
            />
          </div>
        </div>
      </section>

      <section className="py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <p className="text-slate-500 text-sm">
              {filtered.length} {filtered.length === 1 ? 'місто' : filtered.length < 5 ? 'міста' : 'міст'}
            </p>
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-20">
              <MapPin className="w-12 h-12 text-slate-700 mx-auto mb-4" />
              <p className="text-slate-500 text-lg">Місто не знайдено</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filtered.map((city) => {
                const count = executorCounts[city.key] ?? 0;
                return (
                  <Link
                    key={city.key}
                    to={`/city/${city.key}`}
                    className="tech-card rounded-2xl p-5 group hover:border-sky-500/40 transition-all duration-300 block"
                  >
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-10 h-10 bg-sky-500/10 border border-sky-500/20 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-sky-500/20 group-hover:border-sky-500/40 transition-all">
                        <MapPin className="w-5 h-5 text-sky-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h2 className="font-bold text-white text-base group-hover:text-sky-300 transition-colors" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                          {city.name}
                        </h2>
                        <p className="text-slate-500 text-xs mt-0.5 truncate">{city.region}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-slate-500" />
                        {loading ? (
                          <span className="text-xs text-slate-600 animate-pulse">...</span>
                        ) : (
                          <span className={`text-xs font-medium ${count > 0 ? 'text-sky-400' : 'text-slate-600'}`}>
                            {count > 0 ? `${count} виконавц${count === 1 ? 'ь' : count < 5 ? 'і' : 'ів'}` : 'Немає виконавців'}
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-sky-400 group-hover:text-sky-300 transition-colors font-medium">
                        Переглянути →
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="py-16 border-t border-sky-500/10 bg-gradient-to-b from-transparent to-sky-950/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl font-bold text-white mb-3" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Не знайшли своє місто?
          </h2>
          <p className="text-slate-400 mb-8 max-w-xl mx-auto text-sm">
            Створіть замовлення — виконавці з усієї України зможуть надіслати пропозицію або організувати доставку
          </p>
          <Link
            to="/create-order"
            className="btn-tech-accent inline-flex items-center gap-3 px-9 py-4 rounded-xl text-base font-bold"
          >
            <Zap className="w-5 h-5" />
            Створити замовлення
          </Link>
        </div>
      </section>
    </div>
  );
}
