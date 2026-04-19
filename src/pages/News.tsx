import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Calendar, User, ArrowRight, Newspaper, ShieldCheck } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

interface NewsArticle {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  image_url: string;
  category: string;
  author: string;
  published_at: string;
}

const CATEGORIES = ['Всі', 'Новини', 'Технології', '3D-принтери', 'Виставки', 'Бізнес', 'Матеріали'];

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

export default function News() {
  const { profile } = useAuth();
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('Всі');
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadArticles();
  }, []);

  const loadArticles = async () => {
    try {
      const { data } = await supabase
        .from('news')
        .select('id, slug, title, excerpt, image_url, category, author, published_at')
        .eq('status', 'published')
        .order('published_at', { ascending: false });
      if (data) setArticles(data);
    } catch (error) {
      console.error('Error loading news:', error);
    } finally {
      setLoading(false);
    }
  };

  const filtered = articles.filter((a) => {
    const matchCat = activeCategory === 'Всі' || a.category === activeCategory;
    const q = search.toLowerCase();
    const matchSearch = !q || a.title.toLowerCase().includes(q) || a.excerpt.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  const featured = filtered[0];
  const rest = filtered.slice(1);

  return (
    <div className="min-h-screen bg-[#070b14]">
      {/* Header */}
      <section className="relative py-20 overflow-hidden border-b border-sky-500/10" style={{ backgroundImage: "url('/ultimaker-display001.jpg')", backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-[#070b14]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(14,165,233,0.08)_0%,transparent_60%)]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 bg-sky-500/10 border border-sky-500/25 text-sky-300 px-4 py-2 rounded-full text-sm font-medium mb-6">
            <Newspaper className="w-4 h-4" />
            Медіа
          </div>
          <h1
            className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-5 leading-tight"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            Новини <span className="text-gradient-cyan">3D-друку</span>
          </h1>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Актуальні новини про 3D-друк, 3D-принтери, технології, виставки та індустрію
          </p>
        </div>
      </section>

      {/* Filters + Search */}
      <section className="sticky top-[96px] sm:top-[105px] z-30 bg-[#070b14]/95 backdrop-blur-xl border-b border-sky-500/10 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:gap-4 sm:items-center justify-between">
            <div className="flex flex-wrap gap-2 overflow-x-auto pb-1 sm:pb-0">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 border whitespace-nowrap flex-shrink-0 ${
                    activeCategory === cat
                      ? 'bg-sky-500/20 border-sky-400/50 text-sky-300'
                      : 'border-white/10 text-slate-400 hover:border-sky-500/30 hover:text-sky-400'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3 flex-shrink-0 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-72 sm:flex-none">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Пошук новин..."
                  className="w-full bg-white/5 border border-white/10 text-slate-300 placeholder-slate-600 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-sky-500/50 focus:bg-white/8 transition-all"
                />
              </div>
              {profile?.user_type === 'admin' && (
                <Link
                  to="/admin/news"
                  className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white rounded-xl transition-all duration-200 whitespace-nowrap flex-shrink-0"
                  style={{
                    background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
                    boxShadow: '0 0 14px rgba(220,38,38,0.35), inset 0 1px 0 rgba(255,255,255,0.1)',
                  }}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Адмінка
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {loading ? (
          <div className="text-center py-20 text-slate-500">Завантаження...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <Newspaper className="w-12 h-12 text-slate-700 mx-auto mb-4" />
            <p className="text-slate-500 text-lg">Новин не знайдено</p>
          </div>
        ) : (
          <>
            {/* Featured article */}
            {featured && activeCategory === 'Всі' && !search && (
              <Link
                to={`/news/${featured.slug}`}
                className="group block mb-12 tech-card rounded-2xl overflow-hidden hover-lift"
              >
                <div className="grid grid-cols-1 lg:grid-cols-2">
                  <div className="relative overflow-hidden h-48 sm:h-64 lg:h-auto lg:min-h-[260px]">
                    <img
                      src={featured.image_url}
                      alt={featured.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#070b14]/20 lg:block hidden" />
                    <span className={`absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-semibold border ${categoryColors[featured.category] ?? 'bg-sky-500/15 text-sky-400 border-sky-500/25'}`}>
                      {featured.category}
                    </span>
                  </div>
                  <div className="p-8 lg:p-10 flex flex-col justify-center">
                    <span className="inline-block text-xs font-semibold text-sky-400 uppercase tracking-widest mb-3">Головна стаття</span>
                    <h2
                      className="text-2xl lg:text-3xl font-bold text-white mb-4 leading-snug group-hover:text-sky-300 transition-colors"
                      style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                    >
                      {featured.title}
                    </h2>
                    <p className="text-slate-400 mb-6 leading-relaxed">{featured.excerpt}</p>
                    <div className="flex items-center gap-4 text-sm text-slate-500 mb-6">
                      <span className="flex items-center gap-1.5">
                        <User className="w-4 h-4" />
                        {featured.author}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-4 h-4" />
                        {formatDate(featured.published_at)}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-2 text-sky-400 font-semibold text-sm group-hover:gap-3 transition-all">
                      Читати далі
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </Link>
            )}

            {/* Articles grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(activeCategory !== 'Всі' || search ? filtered : rest).map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function ArticleCard({ article }: { article: NewsArticle }) {
  return (
    <Link
      to={`/news/${article.slug}`}
      className="group tech-card rounded-2xl overflow-hidden hover-lift flex flex-col"
    >
      <div className="relative overflow-hidden h-48">
        <img
          src={article.image_url}
          alt={article.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d1525]/60 to-transparent" />
        <span className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-semibold border ${categoryColors[article.category] ?? 'bg-sky-500/15 text-sky-400 border-sky-500/25'}`}>
          {article.category}
        </span>
      </div>
      <div className="p-6 flex flex-col flex-1">
        <h3
          className="text-lg font-bold text-white mb-2 leading-snug group-hover:text-sky-300 transition-colors line-clamp-2"
          style={{ fontFamily: "'Space Grotesk', sans-serif" }}
        >
          {article.title}
        </h3>
        <p className="text-slate-400 text-sm leading-relaxed mb-4 line-clamp-3 flex-1">{article.excerpt}</p>
        <div className="flex items-center justify-between text-xs text-slate-500 pt-4 border-t border-white/5">
          <span className="flex items-center gap-1.5">
            <User className="w-3.5 h-3.5" />
            {article.author}
          </span>
          <span className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            {formatDate(article.published_at)}
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 text-sky-400 text-sm font-semibold mt-4 group-hover:gap-2.5 transition-all">
          Читати далі
          <ArrowRight className="w-4 h-4" />
        </span>
      </div>
    </Link>
  );
}
