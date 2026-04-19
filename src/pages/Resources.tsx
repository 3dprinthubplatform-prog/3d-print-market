import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Wrench, BookOpen, Users, CheckCircle, ArrowRight, MessageCircle, Clock, Tag, ChevronRight, Printer } from 'lucide-react';
import ContactModal from '../components/ContactModal';
import { articles, categoryColors, Article } from './resources/articlesData';

interface Resource {
  name: string;
  description: string;
  pros: string[];
  url: string;
}

interface ResourceCategory {
  id: string;
  title: string;
  icon: any;
  accentCls: string;
  resources: Resource[];
}

const categories: ResourceCategory[] = [
  {
    id: 'models',
    title: 'Готові моделі',
    icon: Box,
    accentCls: 'text-sky-400 bg-sky-500/10 border-sky-500/25',
    resources: [
      {
        name: 'Thingiverse',
        description: 'Найбільша у світі бібліотека безкоштовних 3D-моделей для друку. Тут можна знайти практично все — від побутових предметів до складних механізмів. Модель можна завантажити, одразу надрукувати або відредагувати під свої потреби. Спільнота активна, нові моделі з\'являються щодня. Є зручний пошук та фільтри за категоріями.',
        pros: ['Мільйони безкоштовних моделей', 'Активна спільнота', 'Регулярні оновлення', 'Зручний пошук'],
        url: 'https://www.thingiverse.com',
      },
      {
        name: 'Printables',
        description: 'Сучасна платформа від виробника Prusa з великою та якісною колекцією моделей. Сайт орієнтований на якість: моделі перевіряються та оцінюються спільнотою. Є система рейтингу та відгуків, яка допомагає вибрати найкращий варіант. Підтримує завантаження у форматах STL, OBJ, 3MF. Частина моделей платна, але більшість — безкоштовна.',
        pros: ['Висока якість моделей', 'Перевірений контент', 'Відгуки та рейтинги', 'Різні формати'],
        url: 'https://www.printables.com',
      },
      {
        name: 'MyMiniFactory',
        description: 'Платформа з акцентом на якісні та перевірені моделі від досвідчених дизайнерів. Тут зібрані колекції від відомих художників та брендів. Кожна модель гарантовано придатна для 3D-друку. Є платні та безкоштовні варіанти, а також підписки для доступу до преміум-колекцій. Особливо популярна серед фанатів фігурок і декору.',
        pros: ['Перевірені дизайнери', 'Ексклюзивні колекції', 'Гарантія придатності', 'Популярні фігурки'],
        url: 'https://www.myminifactory.com',
      },
    ],
  },
  {
    id: 'software',
    title: 'Програми для 3D',
    icon: Wrench,
    accentCls: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25',
    resources: [
      {
        name: 'Fusion 360',
        description: 'Професійна CAD/CAM-програма від Autodesk для проектування деталей та механізмів. Дозволяє створювати точні технічні моделі з параметрами та розмірами. Безкоштовна для некомерційного використання. Має хмарне зберігання та інструменти для підготовки до друку. Ідеальна для інженерів, конструкторів та тих, хто проектує функціональні деталі.',
        pros: ['Безкоштовно для хобі', 'Параметричне моделювання', 'Хмарне зберігання', 'Інструменти для друку'],
        url: 'https://www.autodesk.com/products/fusion-360',
      },
      {
        name: 'Blender',
        description: 'Повністю безкоштовний та відкритий редактор 3D-графіки з потужними можливостями моделювання. Підтримує скульптинг, анімацію, рендер та багато іншого. Має великий досвідчений ентузіаст-розробниками. Ідеально підходить для органічних форм, фігурок та арту. Величезна кількість безкоштовних уроків та плагінів онлайн.',
        pros: ['Повністю безкоштовний', 'Відкритий код', 'Скульптинг та анімація', 'Величезна спільнота'],
        url: 'https://www.blender.org',
      },
      {
        name: 'Tinkercad',
        description: 'Простий та зручний браузерний інструмент для початківців від Autodesk. Не потребує встановлення, все працює в браузері. Інтуїтивний інтерфейс дозволяє створити просту модель за кілька хвилин. Є вбудовані уроки для дітей та школярів. Відмінний стартовий майданчик перед переходом до складніших програм.',
        pros: ['Без встановлення', 'Ідеально для початківців', 'Вбудовані уроки', 'Швидкий старт'],
        url: 'https://www.tinkercad.com',
      },
      {
        name: 'PrusaSlicer',
        description: 'Один з найпопулярніших слайсерів для підготовки моделей до 3D-друку. Конвертує 3D-модель у G-code для принтера. Підтримує більшість принтерів, має розширені налаштування якості, підтримок та заповнення. Постійно оновлюється командою Prusa та спільнотою. Безкоштовний та відкритий.',
        pros: ['Безкоштовний', 'Широка підтримка принтерів', 'Розширені налаштування', 'Регулярні оновлення'],
        url: 'https://www.prusa3d.com/prusaslicer',
      },
    ],
  },
  {
    id: 'learning',
    title: 'Навчання',
    icon: BookOpen,
    accentCls: 'text-amber-400 bg-amber-500/10 border-amber-500/25',
    resources: [
      {
        name: 'All3DP',
        description: 'Провідний англомовний онлайн-журнал про 3D-друк. Публікує огляди принтерів та матеріалів, новини індустрії, посібники з налаштування та усунення проблем. Є великий розділ з порівняннями принтерів за різними критеріями. Команда регулярно тестує нові пристрої та публікує чесні відгуки.',
        pros: ['Огляди та порівняння', 'Актуальні новини', 'Гайди з налаштування', 'Чесні відгуки'],
        url: 'https://all3dp.com',
      },
      {
        name: 'YouTube: Maker\'s Muse',
        description: 'Популярний англомовний YouTube-канал від австралійця Angus Deveson. Відео охоплюють огляди принтерів, цікаві проєкти та корисні поради. Якість контенту дуже висока, подача — зрозуміла та захоплива. Є відео для початківців і для досвідчених ентузіастів.',
        pros: ['Висока якість відео', 'Різні рівні складності', 'Цікаві проєкти', 'Досвідчений автор'],
        url: 'https://www.youtube.com/@MakersMuse',
      },
      {
        name: 'YouTube: Teaching Tech',
        description: 'Технічний YouTube-канал з детальними гайдами по калібруванню та налаштуванню принтерів. Автор — Michael Laws — пояснює складні теми просто та зрозуміло. Є повний курс з налаштування FDM-принтерів від нуля. Відмінний ресурс, якщо ваш принтер не дає ідеальної якості або виникають проблеми.',
        pros: ['Детальне калібрування', 'Вирішення проблем', 'Курс для початківців', 'Технічна глибина'],
        url: 'https://www.youtube.com/@TeachingTech',
      },
    ],
  },
  {
    id: 'communities',
    title: 'Спільноти',
    icon: Users,
    accentCls: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/25',
    resources: [
      {
        name: 'Reddit: r/3Dprinting',
        description: 'Найбільша онлайн-спільнота 3D-ентузіастів у світі з мільйонами учасників. Тут обговорюють принтери, матеріали, проєкти та допомагають один одному з проблемами. Щодня публікуються сотні постів з результатами друку та питаннями. Є підфоруми для початківців, ремонту, моделювання тощо.',
        pros: ['Мільйони учасників', 'Швидка допомога', 'Багато підфорумів', 'Архів питань'],
        url: 'https://www.reddit.com/r/3Dprinting/',
      },
      {
        name: 'Facebook: 3D Printing Ukraine',
        description: 'Українська Facebook-група для обміну досвідом та обговорення проєктів. Тут можна отримати поради від досвідчених майстрів українською мовою. Публікуються огляди обладнання, доступного на українському ринку. Учасники діляться результатами своїх робіт та помічають помилки один одного.',
        pros: ['Українська мова', 'Локальні поради', 'Ринок обладнання', 'Відчуття спільноти'],
        url: 'https://www.facebook.com/groups/3dprintingukraine',
      },
      {
        name: 'Discord: 3D Printing',
        description: 'Активний Discord-сервер для спілкування в реальному часі з ентузіастами 3D-друку. Є окремі канали для різних тем: налаштування, матеріали, огляди, проєкти. Можна швидко отримати відповідь на питання або поділитися своєю роботою. Проводяться конкурси та спільні проєкти.',
        pros: ['Спілкування в реальному часі', 'Тематичні канали', 'Конкурси', 'Активна аудиторія'],
        url: 'https://discord.gg/3dprinting',
      },
    ],
  },
];

const SCROLL_KEY = 'resources_scroll_y';

function ArticleCard({ article, onClick }: { article: Article; onClick: () => void }) {
  const badgeClass = categoryColors[article.category] || 'bg-slate-500/15 text-slate-400 border border-slate-500/25';
  return (
    <div className="tech-card rounded-2xl overflow-hidden cursor-pointer group" onClick={onClick}>
      <div className="h-44 overflow-hidden relative">
        <img
          src={article.image}
          alt={article.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d1829]/90 via-transparent to-transparent" />
        <div className="absolute bottom-3 left-4">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${badgeClass}`}>
            <Tag className="w-3 h-3" />
            {article.category}
          </span>
        </div>
      </div>
      <div className="p-5">
        <div className="flex items-center gap-2 text-xs text-slate-600 mb-2">
          <Clock className="w-3.5 h-3.5" />
          <span>{article.readTime} хв читання</span>
          <span>·</span>
          <span>{new Date(article.date).toLocaleDateString('uk-UA', { day: 'numeric', month: 'long' })}</span>
        </div>
        <h3 className="text-base font-bold text-white mb-1.5 group-hover:text-sky-300 transition-colors leading-snug" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
          {article.title}
        </h3>
        <p className="text-slate-500 text-sm leading-relaxed mb-3 line-clamp-2">
          {article.preview}
        </p>
        <div className="flex items-center gap-1 text-sky-400 text-sm font-medium group-hover:gap-2 transition-all">
          Читати <ChevronRight className="w-4 h-4" />
        </div>
      </div>
    </div>
  );
}

export default function Resources() {
  const [contactOpen, setContactOpen] = useState(false);
  const navigate = useNavigate();
  const restoredRef = useRef(false);

  useEffect(() => {
    if (restoredRef.current) return;
    restoredRef.current = true;
    const saved = sessionStorage.getItem(SCROLL_KEY);
    if (saved) {
      const y = parseInt(saved, 10);
      sessionStorage.removeItem(SCROLL_KEY);
      requestAnimationFrame(() => {
        window.scrollTo({ top: y, behavior: 'instant' });
      });
    }
  }, []);

  const handleArticleClick = (article: Article) => {
    sessionStorage.setItem(SCROLL_KEY, String(window.scrollY));
    navigate(`/resources/${article.id}`);
  };

  return (
    <div className="min-h-screen bg-[#070b14]">
      <div
        className="relative flex items-end border-b border-sky-500/10 pt-32 pb-0"
        style={{backgroundImage: "url('https://images.pexels.com/photos/8294606/pexels-photo-8294606.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop')", backgroundSize: 'cover', backgroundPosition: 'center', backgroundAttachment: 'scroll'}}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/40 to-[#070b14]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_50%,rgba(14,165,233,0.08)_0%,transparent_60%)]" />
        <div className="relative w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 bg-sky-500/15 border border-sky-500/25 rounded-lg flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-sky-400" />
            </div>
            <span className="text-sky-400 text-sm font-medium uppercase tracking-widest">Корисні ресурси</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-3 leading-tight" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Все що потрібно для 3D-друку
          </h1>
          <p className="text-slate-300 text-lg max-w-xl">
            Зібрали найкращі інструменти, платформи та спільноти — від пошуку моделей до навчання.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="space-y-14">
          {categories.map((category) => {
            const Icon = category.icon;
            const [iconCls, bgCls, borderCls] = category.accentCls.split(' ');
            return (
              <div key={category.id}>
                <div className="flex items-center gap-3 mb-7">
                  <div className={`w-9 h-9 ${bgCls} border ${borderCls} rounded-xl flex items-center justify-center`}>
                    <Icon className={`w-4.5 h-4.5 ${iconCls}`} />
                  </div>
                  <h2 className="text-xl font-bold text-white" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>{category.title}</h2>
                  <div className="flex-1 h-px bg-sky-500/10 ml-2" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {category.resources.map((resource) => (
                    <div key={resource.name} className="tech-card rounded-2xl p-6 flex flex-col">
                      <h3 className="text-base font-bold text-white mb-3">{resource.name}</h3>
                      <p className="text-slate-500 text-sm leading-relaxed mb-5 flex-1">
                        {resource.description}
                      </p>
                      <div className="mb-5">
                        <ul className="space-y-1.5">
                          {resource.pros.map((pro) => (
                            <li key={pro} className="flex items-center gap-2 text-sm text-slate-400">
                              <CheckCircle className={`w-3.5 h-3.5 flex-shrink-0 ${iconCls}`} />
                              {pro}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <a
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl text-sm font-semibold border transition-all hover:opacity-90 ${bgCls} ${borderCls} ${iconCls}`}
                      >
                        Перейти
                        <ArrowRight className="w-4 h-4" />
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-20 mb-2">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-9 h-9 bg-sky-500/10 border border-sky-500/25 rounded-xl flex items-center justify-center">
              <Printer className="w-4.5 h-4.5 text-sky-400" />
            </div>
            <h2 className="text-xl font-bold text-white" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Все про 3D друк</h2>
            <div className="flex-1 h-px bg-sky-500/10 ml-2" />
          </div>
          <p className="text-slate-500 text-sm mb-8 max-w-2xl">
            Статті для тих, хто тільки знайомиться з темою, і для досвідчених майстрів — від основ технології до порад із замовлення та заробітку.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {articles.map((article) => (
              <ArticleCard
                key={article.id}
                article={article}
                onClick={() => handleArticleClick(article)}
              />
            ))}
          </div>
        </div>

        <div className="mt-16 bg-gradient-to-r from-sky-500/10 to-cyan-500/5 border border-sky-500/20 rounded-2xl p-10 text-center">
          <h3 className="text-2xl font-bold text-white mb-3" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Є корисний ресурс, якого немає в списку?
          </h3>
          <p className="text-slate-400 mb-7 text-base">
            Напишіть нам, і ми додамо його до нашої колекції
          </p>
          <button
            onClick={() => setContactOpen(true)}
            className="btn-tech-primary inline-flex items-center gap-2 px-7 py-3 rounded-xl font-semibold"
          >
            <MessageCircle className="w-4 h-4" />
            Зв'язатися з нами
          </button>
        </div>
        <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
      </div>
    </div>
  );
}
