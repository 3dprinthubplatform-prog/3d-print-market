import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Calendar, User, Tag, ArrowLeft, ArrowRight, Newspaper } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface NewsArticle {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  image_url: string;
  category: string;
  author: string;
  published_at: string;
}

const categoryColors: Record<string, string> = {
  'Новини': 'bg-sky-500/15 text-sky-400 border-sky-500/25',
  'Технології': 'bg-cyan-500/15 text-cyan-400 border-cyan-500/25',
  '3D-принтери': 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
  'Виставки': 'bg-amber-500/15 text-amber-400 border-amber-500/25',
  'Бізнес': 'bg-orange-500/15 text-orange-400 border-orange-500/25',
  'Матеріали': 'bg-teal-500/15 text-teal-400 border-teal-500/25',
};

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('uk-UA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default function NewsDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [article, setArticle] = useState<NewsArticle | null>(null);
  const [related, setRelated] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (slug) loadArticle(slug);
  }, [slug]);

  const loadArticle = async (s: string) => {
    setLoading(true);
    try {
      const { data } = await supabase
        .from('news')
        .select('*')
        .eq('slug', s)
        .eq('status', 'published')
        .maybeSingle();

      if (!data) {
        navigate('/news');
        return;
      }

      setArticle(data);

      const { data: relatedData } = await supabase
        .from('news')
        .select('id, slug, title, excerpt, image_url, category, author, published_at')
        .eq('status', 'published')
        .neq('slug', s)
        .order('published_at', { ascending: false })
        .limit(3);

      if (relatedData) setRelated(relatedData);
    } catch (error) {
      console.error('Error loading article:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070b14] flex items-center justify-center">
        <div className="text-slate-500">Завантаження...</div>
      </div>
    );
  }

  if (!article) return null;

  return (
    <div className="min-h-screen bg-[#070b14]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-20">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-slate-500 mb-8">
          <Link to="/news" className="hover:text-sky-400 transition-colors flex items-center gap-1.5">
            <ArrowLeft className="w-4 h-4" />
            Всі новини
          </Link>
          <span>/</span>
          <span className="text-slate-400 truncate">{article.title}</span>
        </div>

        {/* Category badge */}
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border mb-5 ${categoryColors[article.category] ?? 'bg-sky-500/15 text-sky-400 border-sky-500/25'}`}>
          <Tag className="w-3 h-3" />
          {article.category}
        </span>

        {/* Article header */}
        <h1
          className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6 leading-tight"
          style={{ fontFamily: "'Space Grotesk', sans-serif" }}
        >
          {article.title}
        </h1>

        <div className="flex flex-wrap items-center gap-5 text-sm text-slate-400 mb-8">
          <span className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-sky-500 to-cyan-400 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
              {article.author.charAt(0)}
            </div>
            {article.author}
          </span>
          <span className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4" />
            {formatDate(article.published_at)}
          </span>
        </div>

        {/* Cover image */}
        {article.image_url && (
          <div className="relative rounded-2xl overflow-hidden mb-10 border border-white/8 shadow-2xl shadow-black/50">
            <img
              src={article.image_url}
              alt={article.title}
              className="w-full object-cover max-h-[420px]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
          </div>
        )}

        {/* Content */}
        <div
          className="prose-news"
          dangerouslySetInnerHTML={{ __html: article.content }}
        />

        {/* Back button */}
        <div className="mt-12 pt-8 border-t border-white/8">
          <Link
            to="/news"
            className="inline-flex items-center gap-2 btn-tech-outline px-6 py-3 rounded-xl text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Повернутись до новин
          </Link>
        </div>
      </div>

      {/* Related news */}
      {related.length > 0 && (
        <section className="border-t border-sky-500/10 bg-[#050911] py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2
              className="text-2xl font-bold text-white mb-8"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Інші <span className="text-gradient-cyan">новини</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((a) => (
                <Link
                  key={a.id}
                  to={`/news/${a.slug}`}
                  className="group tech-card rounded-2xl overflow-hidden hover-lift flex flex-col"
                >
                  <div className="relative overflow-hidden h-44">
                    <img
                      src={a.image_url}
                      alt={a.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0d1525]/60 to-transparent" />
                    <span className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-semibold border ${categoryColors[a.category] ?? 'bg-sky-500/15 text-sky-400 border-sky-500/25'}`}>
                      {a.category}
                    </span>
                  </div>
                  <div className="p-5 flex flex-col flex-1">
                    <h3
                      className="font-bold text-white mb-2 leading-snug group-hover:text-sky-300 transition-colors line-clamp-2"
                      style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                    >
                      {a.title}
                    </h3>
                    <p className="text-slate-400 text-sm line-clamp-2 flex-1">{a.excerpt}</p>
                    <div className="flex items-center justify-between text-xs text-slate-500 mt-4 pt-3 border-t border-white/5">
                      <span>{a.author}</span>
                      <span>{formatDate(a.published_at)}</span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-sky-400 text-sm font-semibold mt-3 group-hover:gap-2.5 transition-all">
                      Читати
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
