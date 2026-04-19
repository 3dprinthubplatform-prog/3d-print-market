import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, Tag } from 'lucide-react';
import { articles, categoryColors } from './resources/articlesData';

export default function ResourceArticle() {
  const { articleId } = useParams<{ articleId: string }>();
  const navigate = useNavigate();

  const article = articles.find((a) => a.id === articleId);

  if (!article) {
    return (
      <div className="min-h-screen bg-[#070b14] flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-400 mb-4">Статтю не знайдено</p>
          <button
            onClick={() => navigate('/resources')}
            className="inline-flex items-center gap-2 text-sky-400 hover:text-sky-300 transition-colors text-sm font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            Повернутись до Корисного
          </button>
        </div>
      </div>
    );
  }

  const badgeClass = categoryColors[article.category] || 'bg-slate-500/15 text-slate-400 border border-slate-500/25';

  const handleBack = () => {
    navigate('/resources');
  };

  const renderContent = (content: string) => {
    return content.split('\n\n').map((paragraph, i) => {
      if (paragraph.startsWith('**') && paragraph.endsWith('**')) {
        return (
          <h3 key={i} className="text-xl font-bold text-white mt-8 mb-3" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            {paragraph.replace(/\*\*/g, '')}
          </h3>
        );
      }
      if (paragraph.includes('\n-')) {
        const lines = paragraph.split('\n');
        const title = lines[0];
        const items = lines.slice(1).filter(l => l.startsWith('-'));
        return (
          <div key={i}>
            {title && <p className="text-slate-300 leading-relaxed mb-2">{title}</p>}
            <ul className="space-y-1.5 mb-4">
              {items.map((item, j) => (
                <li key={j} className="text-slate-400 leading-relaxed pl-4 border-l-2 border-sky-500/30 text-sm">
                  {item.replace(/^-\s*/, '')}
                </li>
              ))}
            </ul>
          </div>
        );
      }
      const parts = paragraph.split(/(\*\*[^*]+\*\*)/g);
      return (
        <p key={i} className="text-slate-400 leading-relaxed mb-4 text-base">
          {parts.map((part, j) =>
            part.startsWith('**') && part.endsWith('**')
              ? <strong key={j} className="font-semibold text-white">{part.replace(/\*\*/g, '')}</strong>
              : part
          )}
        </p>
      );
    });
  };

  return (
    <div className="min-h-screen bg-[#070b14]">
      <div className="bg-[#050911] border-b border-sky-500/10">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <button
            onClick={handleBack}
            className="inline-flex items-center gap-2 text-slate-500 hover:text-sky-300 transition-colors mb-6 text-sm font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            Назад до корисного
          </button>
          <div className="flex items-center gap-3 mb-4">
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${badgeClass}`}>
              <Tag className="w-3 h-3" />
              {article.category}
            </span>
            <span className="flex items-center gap-1 text-xs text-slate-600">
              <Clock className="w-3.5 h-3.5" />
              {article.readTime} хв читання
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-3 leading-tight" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            {article.title}
          </h1>
          <p className="text-slate-600 text-sm">
            {new Date(article.date).toLocaleDateString('uk-UA', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
      </div>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="rounded-2xl overflow-hidden mb-10 border border-sky-500/10">
          <img src={article.image} alt={article.title} className="w-full h-72 object-cover opacity-85" />
        </div>
        <p className="text-base text-slate-300 leading-relaxed mb-8 font-medium border-l-4 border-sky-500/40 pl-5 italic">
          {article.preview}
        </p>
        <div>{renderContent(article.content)}</div>
      </div>
    </div>
  );
}
