import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Search, X, ArrowRight } from 'lucide-react';

interface City {
  key: string;
  name: string;
  region: string;
}

const cities: City[] = [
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

interface Props {
  onClose: () => void;
  redirectTo: string;
}

export default function CitySelectModal({ onClose, redirectTo }: Props) {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const filtered = cities.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.region.toLowerCase().includes(search.toLowerCase())
  );

  const handleSelect = (cityName: string) => {
    sessionStorage.setItem('selectedCity', cityName);
    navigate(`/auth?redirect=${encodeURIComponent(redirectTo)}`);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-lg bg-[#0a1020] border border-sky-500/20 rounded-2xl shadow-[0_0_60px_rgba(14,165,233,0.15)] overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-sky-500/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-sky-500/15 border border-sky-500/25 rounded-xl flex items-center justify-center">
              <MapPin className="w-5 h-5 text-sky-400" />
            </div>
            <div>
              <h2 className="font-bold text-white text-lg" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                Оберіть ваше місто
              </h2>
              <p className="text-slate-500 text-xs mt-0.5">Крок 1 з 2 — потім вхід або реєстрація</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center text-slate-500 hover:text-white hover:bg-white/10 rounded-lg transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 border-b border-sky-500/10">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Пошук міста..."
              autoFocus
              className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-sky-500/20 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-sky-500/50 focus:ring-1 focus:ring-sky-500/30 transition-all text-sm"
            />
          </div>
        </div>

        <div className="overflow-y-auto max-h-[45vh] sm:max-h-80 p-2">
          {filtered.length === 0 ? (
            <p className="text-center text-slate-500 py-8 text-sm">Місто не знайдено</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
              {filtered.map(city => (
                <button
                  key={city.key}
                  onClick={() => handleSelect(city.name)}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-sky-500/10 hover:border-sky-500/30 border border-transparent text-left transition-all group"
                >
                  <MapPin className="w-3.5 h-3.5 text-slate-600 group-hover:text-sky-400 transition-colors flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-300 group-hover:text-white transition-colors truncate">
                      {city.name}
                    </p>
                    <p className="text-xs text-slate-600 truncate">{city.region}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-sky-500/10">
          <button
            onClick={() => navigate(`/auth?redirect=${encodeURIComponent(redirectTo)}`)}
            className="w-full flex items-center justify-center gap-2 py-2.5 text-sm text-slate-400 hover:text-sky-300 transition-colors"
          >
            Пропустити вибір міста
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
