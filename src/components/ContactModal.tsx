import { X, Mail, Phone } from 'lucide-react';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ContactModal({ isOpen, onClose }: ContactModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-md" />
      <div
        className="relative bg-[#0a1020] border border-sky-500/20 rounded-2xl shadow-[0_0_60px_rgba(0,0,0,0.8)] w-full max-w-sm p-8"
        style={{boxShadow: '0 0 60px rgba(0,0,0,0.8), 0 0 40px rgba(56,189,248,0.05)'}}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-sky-500/40 to-transparent rounded-t-2xl" />

        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-500 hover:text-sky-400 transition-colors p-1 rounded-lg hover:bg-sky-500/10"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-6">
          <h2 className="text-xl font-bold text-white mb-1" style={{fontFamily: "'Space Grotesk', sans-serif"}}>
            Зв'язатися з нами
          </h2>
          <p className="text-slate-500 text-sm">Ми завжди готові відповісти на ваші запитання</p>
        </div>

        <div className="space-y-3">
          <a
            href="mailto:3dprinthubplatform@gmail.com"
            className="flex items-center gap-4 p-4 rounded-xl border border-sky-500/15 hover:border-sky-500/40 bg-white/3 hover:bg-sky-500/8 transition-all group"
          >
            <div className="w-10 h-10 bg-sky-500/15 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-sky-500/25 transition-colors shadow-[0_0_10px_rgba(56,189,248,0.1)]">
              <Mail className="w-5 h-5 text-sky-400" />
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-0.5">Електронна пошта</div>
              <div className="text-sm font-semibold text-slate-200 group-hover:text-sky-300 transition-colors">
                3dprinthubplatform@gmail.com
              </div>
            </div>
          </a>

          <a
            href="tel:+380673417452"
            className="flex items-center gap-4 p-4 rounded-xl border border-sky-500/15 hover:border-sky-500/40 bg-white/3 hover:bg-sky-500/8 transition-all group"
          >
            <div className="w-10 h-10 bg-sky-500/15 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-sky-500/25 transition-colors shadow-[0_0_10px_rgba(56,189,248,0.1)]">
              <Phone className="w-5 h-5 text-sky-400" />
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-0.5">Телефон</div>
              <div className="text-sm font-semibold text-slate-200 group-hover:text-sky-300 transition-colors">
                +380 67 341 74 52
              </div>
            </div>
          </a>
        </div>
      </div>
    </div>
  );
}
