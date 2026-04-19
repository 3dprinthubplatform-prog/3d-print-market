import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Cpu, Mail, Phone, MapPin, Zap } from 'lucide-react';
import ContactModal from './ContactModal';

export default function Footer() {
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <footer className="bg-[#050911] border-t border-sky-500/10 text-slate-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-10">
          <div>
            <div className="flex items-center space-x-2.5 mb-4">
              <div className="w-8 h-8 bg-gradient-to-br from-sky-500 to-cyan-400 rounded-lg flex items-center justify-center shadow-[0_0_12px_rgba(56,189,248,0.4)]">
                <Cpu className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-bold text-white" style={{fontFamily: "'Space Grotesk', sans-serif"}}>
                Print<span className="text-gradient-cyan">Hub</span> UA
              </span>
            </div>
            <p className="text-sm text-slate-500 leading-relaxed">
              Технологічний маркетплейс 3D-друку в Україні. Швидко, якісно, сучасно.
            </p>
            <div className="mt-4 flex items-center gap-2">
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
              <span className="text-xs text-emerald-400 font-medium">Платформа активна</span>
            </div>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider flex items-center gap-2">
              <span className="w-4 h-px bg-sky-500/50" />
              Міста
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { to: '/city/kyiv', label: '3D друк Київ' },
                { to: '/city/lviv', label: '3D друк Львів' },
                { to: '/city/kharkiv', label: '3D друк Харків' },
                { to: '/city/odesa', label: '3D друк Одеса' },
              ].map(({ to, label }) => (
                <li key={to}>
                  <Link to={to} className="hover:text-sky-400 transition-colors duration-200 flex items-center gap-2 group">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-600 group-hover:bg-sky-400 transition-colors" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider flex items-center gap-2">
              <span className="w-4 h-px bg-sky-500/50" />
              Навігація
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { to: '/', label: 'Головна' },
                { to: '/orders', label: 'Замовлення' },
                { to: '/create-order', label: 'Створити замовлення' },
                { to: '/auth', label: 'Стати виконавцем' },
              ].map(({ to, label }) => (
                <li key={to}>
                  <Link to={to} className="hover:text-sky-400 transition-colors duration-200 flex items-center gap-2 group">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-600 group-hover:bg-sky-400 transition-colors" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider flex items-center gap-2">
              <span className="w-4 h-px bg-sky-500/50" />
              Контакти
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <button
                  onClick={() => setContactOpen(true)}
                  className="flex items-center gap-2.5 hover:text-sky-400 transition-colors duration-200 group text-left w-full"
                >
                  <div className="w-7 h-7 bg-sky-500/10 rounded-md flex items-center justify-center group-hover:bg-sky-500/20 transition-colors flex-shrink-0">
                    <Mail className="w-3.5 h-3.5 text-sky-400" />
                  </div>
                  3dprinthubplatform@gmail.com
                </button>
              </li>
              <li>
                <button
                  onClick={() => setContactOpen(true)}
                  className="flex items-center gap-2.5 hover:text-sky-400 transition-colors duration-200 group text-left w-full"
                >
                  <div className="w-7 h-7 bg-sky-500/10 rounded-md flex items-center justify-center group-hover:bg-sky-500/20 transition-colors flex-shrink-0">
                    <Phone className="w-3.5 h-3.5 text-sky-400" />
                  </div>
                  +380 67 341 74 52
                </button>
              </li>
              <li className="flex items-center gap-2.5 text-slate-500">
                <div className="w-7 h-7 bg-white/5 rounded-md flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-3.5 h-3.5 text-slate-500" />
                </div>
                Київ, Україна
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-sky-500/10 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-600">&copy; 2026 PrintHub UA. Всі права захищено.</p>
          <div className="flex items-center gap-1.5 text-xs text-slate-600">
            <Zap className="w-3 h-3 text-sky-500" />
            <span>Powered by advanced 3D technology</span>
          </div>
        </div>
      </div>
      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
    </footer>
  );
}
