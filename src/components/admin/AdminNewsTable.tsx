import { useState } from 'react';
import { Eye, EyeOff, Pencil, Trash2, ExternalLink, X, ImageOff } from 'lucide-react';
import { NewsArticle } from './AdminNewsForm';

const categoryColors: Record<string, string> = {
  'Новини': 'bg-sky-500/15 text-sky-400 border-sky-500/25',
  'Технології': 'bg-cyan-500/15 text-cyan-400 border-cyan-500/25',
  '3D-принтери': 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
  'Виставки': 'bg-amber-500/15 text-amber-400 border-amber-500/25',
  'Бізнес': 'bg-orange-500/15 text-orange-400 border-orange-500/25',
  'Матеріали': 'bg-teal-500/15 text-teal-400 border-teal-500/25',
};

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('uk-UA', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

interface Props {
  articles: NewsArticle[];
  onEdit: (a: NewsArticle) => void;
  onDelete: (id: string) => void;
  onToggleStatus: (a: NewsArticle) => void;
}

export default function AdminNewsTable({ articles, onEdit, onDelete, onToggleStatus }: Props) {
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const confirmDelete = (id: string) => {
    onDelete(id);
    setDeleteConfirm(null);
  };

  if (articles.length === 0) {
    return (
      <div className="text-center py-20 px-4">
        <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/8 flex items-center justify-center mx-auto mb-4">
          <ImageOff className="w-7 h-7 text-slate-600" />
        </div>
        <p className="text-slate-400 font-medium">Новин не знайдено</p>
        <p className="text-slate-600 text-sm mt-1">Спробуйте змінити фільтри або додайте першу новину</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {articles.map((article) => (
        <div
          key={article.id}
          className="group flex items-start sm:items-center gap-4 p-4 sm:p-5 rounded-xl border border-white/8 bg-[#0a1020]/60 hover:border-sky-500/25 hover:bg-[#0d1525]/80 transition-all duration-200"
        >
          <div className="flex-shrink-0 w-14 h-14 sm:w-16 sm:h-16 rounded-lg overflow-hidden bg-white/5 border border-white/8">
            {article.image_url ? (
              <img
                src={article.image_url}
                alt={article.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <ImageOff className="w-5 h-5 text-slate-700" />
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span
                className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${
                  article.status === 'published'
                    ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25'
                    : 'bg-slate-700/40 text-slate-500 border-slate-600/30'
                }`}
              >
                {article.status === 'published' ? 'Опубліковано' : 'Чернетка'}
              </span>
              <span className={`text-xs px-2 py-0.5 rounded-full border ${categoryColors[article.category] ?? 'bg-sky-500/15 text-sky-400 border-sky-500/25'}`}>
                {article.category}
              </span>
            </div>

            <h3 className="font-semibold text-white text-sm sm:text-base leading-snug truncate max-w-lg">
              {article.title}
            </h3>

            {article.excerpt && (
              <p className="text-slate-500 text-xs mt-0.5 truncate max-w-lg hidden sm:block">
                {article.excerpt}
              </p>
            )}

            <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-600">
              <span>{article.author}</span>
              <span>&middot;</span>
              <span>{formatDate(article.published_at || article.created_at)}</span>
            </div>
          </div>

          <div className="flex items-center gap-1 flex-shrink-0">
            {article.status === 'published' && (
              <a
                href={`/news/${article.slug}`}
                target="_blank"
                rel="noreferrer"
                title="Переглянути на сайті"
                className="p-2 rounded-lg text-slate-600 hover:text-sky-400 hover:bg-sky-500/10 transition-all"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            )}

            <button
              onClick={() => onToggleStatus(article)}
              title={article.status === 'published' ? 'Зняти з публікації' : 'Опублікувати'}
              className="p-2 rounded-lg text-slate-600 hover:text-amber-400 hover:bg-amber-500/10 transition-all"
            >
              {article.status === 'published'
                ? <EyeOff className="w-4 h-4" />
                : <Eye className="w-4 h-4" />
              }
            </button>

            <button
              onClick={() => onEdit(article)}
              title="Редагувати"
              className="p-2 rounded-lg text-slate-600 hover:text-sky-400 hover:bg-sky-500/10 transition-all"
            >
              <Pencil className="w-4 h-4" />
            </button>

            {deleteConfirm === article.id ? (
              <div className="flex items-center gap-1 ml-1">
                <button
                  onClick={() => confirmDelete(article.id)}
                  className="px-3 py-1.5 text-xs font-bold bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg hover:bg-red-500/30 transition-all"
                >
                  Видалити
                </button>
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="p-1.5 text-slate-500 hover:text-slate-300 transition-all"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setDeleteConfirm(article.id)}
                title="Видалити"
                className="p-2 rounded-lg text-slate-600 hover:text-red-400 hover:bg-red-500/10 transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
