import { useState } from 'react';
import { ArrowLeft, Clock, Tag, ChevronRight, BookOpen } from 'lucide-react';

interface Article {
  id: string;
  title: string;
  preview: string;
  content: string;
  category: string;
  readTime: number;
  date: string;
  image: string;
}

const articles: Article[] = [
  {
    id: 'how-to-order-3d-print-ukraine',
    title: 'Як замовити 3D друк в Україні: повний гайд для новачка',
    preview: '3D друк на замовлення в Україні стає все більш популярним. Сьогодні можна швидко створити деталь, прототип або навіть декоративний виріб без необхідності купувати власний 3D-принтер.',
    content: `**Що таке 3D друк на замовлення**

3D друк — це процес створення фізичних об'єктів із цифрової моделі. Ви можете надати готову STL модель або описати ідею, а виконавець підготує її до друку.

Замовити 3D друк в Україні можна онлайн через спеціальні платформи, де виконавці пропонують свої послуги.

**Скільки коштує 3D друк**

Ціна залежить від:
- розміру моделі
- матеріалу (PLA, ABS, PETG)
- складності
- часу друку

У середньому:
- прості деталі: 200–500 грн
- корпуси: 500–1500 грн
- складні проекти: від 2000 грн

**Як замовити 3D друк онлайн**

Процес дуже простий:
- Створіть замовлення
- Опишіть деталь або завантажте модель
- Отримайте пропозиції від виконавців
- Оберіть найкращий варіант

**Де знайти 3D моделі**

Якщо у вас немає моделі, можна скористатися безкоштовними ресурсами:
- Thingiverse
- Printables
- MyMiniFactory

Там є тисячі готових STL файлів для друку.

**На що звернути увагу**

Перед замовленням:
- перевірте рейтинг виконавця
- уточніть матеріал
- домовтесь про терміни
- уточніть доставку

**Висновок**

3D друк на замовлення — це швидкий і доступний спосіб створити потрібну деталь. Завдяки онлайн-платформам знайти виконавця стало простіше, ніж будь-коли. Спробуйте створити замовлення вже зараз і отримайте пропозиції від виконавців по всій Україні.`,
    category: 'Поради',
    readTime: 5,
    date: '2026-04-08',
    image: 'https://images.pexels.com/photos/3861969/pexels-photo-3861969.jpeg?auto=compress&cs=tinysrgb&w=800',
  },
  {
    id: 'what-is-3d-printing',
    title: 'Що таке 3D друк і як він працює',
    preview: 'Пояснення технології пошарового наплавлення (FDM), SLA та SLS — доступно для новачків. Дізнайтеся, як з котушки пластику народжується реальна деталь.',
    content: `3D друк — це адитивна технологія виготовлення, яка дозволяє створювати тривимірні об'єкти, додаючи матеріал шар за шаром. На відміну від традиційного виробництва, де матеріал видаляють (фрезерування, токарна обробка), 3D принтер будує деталь знизу вгору.

**Як працює FDM-друк**

Найпоширеніша технологія — FDM (Fused Deposition Modeling), або пошарове наплавлення. Принтер розплавляє пластикову нитку (філамент) і наносить її тонкими шарами на платформу. Кожен шар охолоджується та зплавляється з попереднім. Так, шар за шаром, від 0,1 до 0,3 мм, будується готовий виріб.

Процес виглядає так:
1. Ви завантажуєте 3D-модель у форматі STL або OBJ
2. Слайсер (програма) розрізає модель на шари та генерує G-code
3. Принтер читає G-code та виконує рухи відповідно до команд
4. Екструдер нагрівається до 190–250°C і плавить пластик
5. Готова деталь охолоджується і знімається з платформи

**Інші технології**

SLA (Stereolithography) використовує УФ-лазер для затвердіння рідкої фотополімерної смоли. Дає надточну деталізацію — від 0,025 мм. Використовують для ювелірних моделей, стоматологічних виробів, фігурок.

SLS (Selective Laser Sintering) — лазер спікає порошковий матеріал (нейлон, метал). Не потребує підтримок, дозволяє друкувати складні геометрії. Дорожче та переважно промислове застосування.

**Що можна надрукувати**

Практично все: від іграшок та декору до функціональних деталей, прототипів, медичних шаблонів, ортезів. Обмеження — розмір робочого поля принтера та характеристики матеріалу.`,
    category: 'Основи',
    readTime: 5,
    date: '2026-03-15',
    image: 'https://images.pexels.com/photos/3862130/pexels-photo-3862130.jpeg?auto=compress&cs=tinysrgb&w=800',
  },
  {
    id: 'materials-guide',
    title: 'Порівняння матеріалів: PLA, ABS, PETG, TPU',
    preview: 'Яку нитку вибрати для свого проєкту? Детальне порівняння найпопулярніших матеріалів з реальними прикладами застосування.',
    content: `Вибір матеріалу — один з ключових моментів при 3D-друку. Кожен філамент має свої сильні сторони та обмеження. Ось детальний огляд основних варіантів.

**PLA (Polylactic Acid)**

Найпопулярніший матеріал для початківців. Виготовляється з кукурудзяного крохмалю або цукрового очерету — тому вважається екологічним.

Переваги: легко друкується, не потребує нагрітої платформи, мінімальна деформація, є у величезному асортименті кольорів.
Недоліки: крихкий, погано переносить температури вище 60°C, не підходить для вулиці.

Застосування: декор, фігурки, прототипи, навчальні моделі.

**ABS (Acrylonitrile Butadiene Styrene)**

Міцний та термостійкий пластик, з якого роблять автомобільні деталі та побутову техніку.

Переваги: витримує до 100°C, можна клеїти ацетоном (дає гладку поверхню), міцніший за PLA.
Недоліки: потребує закритого принтера (уникнення протягів), запах при друці, схильний до деформації.

Застосування: автозапчастини, корпуси пристроїв, технічні деталі.

**PETG (Polyethylene Terephthalate Glycol)**

Компроміс між PLA та ABS. Простіший у друці, ніж ABS, але міцніший за PLA.

Переваги: хороша міцність, термостійкість до 80°C, стійкість до вологи, харчова безпека (деякі марки).
Недоліки: тягнеться та дає "павутину", трохи складніше налаштувати ніж PLA.

Застосування: ємності для їжі, деталі для вулиці, механічні частини.

**TPU (Thermoplastic Polyurethane)**

Гнучкий матеріал, схожий на гуму. Відкриває зовсім інші можливості.

Переваги: гнучкий та пружний, стійкий до стирання, амортизує удари.
Недоліки: складніший в друці, потребує повільної швидкості, частіше застрягає в екструдері.

Застосування: чохли для телефонів, амортизатори, взуттєві підошви, ущільнювачі.

**Як вибрати**

Для першого принтера — PLA. Для функціональних деталей — PETG або ABS. Для гнучких виробів — TPU. Для деталізованих фігурок — Resin (SLA-друк).`,
    category: 'Матеріали',
    readTime: 7,
    date: '2026-03-22',
    image: 'https://images.pexels.com/photos/4439901/pexels-photo-4439901.jpeg?auto=compress&cs=tinysrgb&w=800',
  },
  {
    id: 'first-order-tips',
    title: 'Як правильно оформити замовлення на 3D-друк',
    preview: 'Практичний гайд: що вказати в замовленні, щоб отримати саме те, що потрібно. Поради від досвідчених виконавців.',
    content: `Правильно оформлене замовлення — це половина успіху. Чим детальніше ви опишете що потрібно, тим точнішу пропозицію отримаєте від виконавця та тим менше непорозумінь виникне в процесі.

**Що обов'язково вказати**

1. Назва та суть замовлення. Коротко і зрозуміло: "Корпус для Arduino Nano", "Підставка для монітора", "Кронштейн для камери".

2. Матеріал. Якщо не знаєте — вкажіть вимоги: "має бути міцним і витримувати температуру 70°C". Виконавець підбере матеріал сам.

3. Колір. Якщо колір важливий — вкажіть. Пам'ятайте, що не всі матеріали є у всіх кольорах.

4. Розміри. Якщо є готова модель — чудово. Якщо ні — вкажіть максимальні розміри деталі та всі критичні габарити.

5. Кількість. Одиничний друк чи серія? Це впливає на ціну та терміни.

6. Якість поверхні. Потрібна постобробка (шліфування, фарбування)? Чи достатньо стандартної якості?

**Як підготувати 3D-модель**

Якщо у вас є готова модель — завантажте файл у форматі STL або OBJ. Перед відправкою перевірте:
- Модель цілісна (немає отворів у полігональній сітці)
- Масштаб правильний
- Орієнтація оптимальна для друку

Якщо моделі немає — опишіть словами або прикріпіть фото схожого виробу. Більшість виконавців можуть зробити 3D-моделювання за додаткову оплату.

**Терміни та бюджет**

Вказуйте реальний дедлайн — не "якомога швидше". Терміновість впливає на ціну. Стандартний час виготовлення простої деталі — 2-5 днів з урахуванням доставки.

Бюджет вказуйте якщо маєте чітке обмеження. Це допоможе виконавцям відразу зорієнтуватися та запропонувати оптимальне рішення.

**Комунікація з виконавцем**

Після отримання пропозицій — не соромтеся ставити питання. Уточніть матеріал, якість, що входить у вартість. Гарний виконавець завжди відповість детально та допоможе вибрати оптимальне рішення для вашого проєкту.`,
    category: 'Поради',
    readTime: 6,
    date: '2026-04-01',
    image: 'https://images.pexels.com/photos/8294606/pexels-photo-8294606.jpeg?auto=compress&cs=tinysrgb&w=800',
  },
  {
    id: 'earn-with-printer',
    title: 'Як заробляти на 3D-принтері в Україні',
    preview: 'Реальні способи монетизації 3D-принтера: від приватних замовлень до продажу готових виробів. Скільки можна заробити та з чого почати.',
    content: `Якщо у вас є 3D-принтер і ви хочете перетворити хобі на джерело доходу — це цілком реально. Розберемо основні шляхи монетизації та що потрібно для старту.

**Виконання замовлень на платформах**

Найпростіший старт — реєстрація на платформах типу PrintHub UA. Ви реєструєтеся як виконавець, вказуєте матеріали та можливості принтера, і отримуєте замовлення від клієнтів.

Середні ціни на ринку:
- Прості деталі (підставки, тримачі) — 200-500 грн
- Корпуси та технічні вироби — 500-1500 грн
- Складні проєкти з моделюванням — 2000+ грн

При завантаженості 4-5 замовлень на тиждень реально отримувати 5000-8000 грн на місяць як додатковий дохід.

**Що потрібно для старту**

Обладнання: принтер у робочому стані, достатній запас філаменту (мінімум 3-5 кольорів PLA, PETG). Не обов'язково мати топовий принтер — Ender 3, Bambu A1 mini або схожі бюджетні моделі цілком підходять.

Навички: вміння налаштувати принтер, базове розуміння слайсерів, здатність оцінити складність замовлення.

Час: виділіть хоча б 1-2 години щодня на виконання замовлень.

**Продаж готових виробів**

Можна друкувати популярні вироби наперед і продавати через OLX, Etsy або власні соцмережі. Добре продаються: органайзери, підставки, аксесуари для смартфонів, декор, іграшки.

**Моделювання під замовлення**

Якщо ви вмієте моделювати в Fusion 360 або Blender — це суттєво збільшує вартість ваших послуг. Комплексна послуга "моделювання + друк" цінується значно вище.

**Висновок**

3D-принтер при правильному підході може перетворитися з витратного хобі на реальне джерело доходу. Головне — якість роботи та добра комунікація з клієнтами. Репутація в цій сфері будується швидко.`,
    category: 'Бізнес',
    readTime: 8,
    date: '2026-04-05',
    image: 'https://images.pexels.com/photos/3913025/pexels-photo-3913025.jpeg?auto=compress&cs=tinysrgb&w=800',
  },
];

const categoryColors: Record<string, string> = {
  'Основи': 'bg-sky-500/15 text-sky-400 border border-sky-500/25',
  'Матеріали': 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25',
  'Поради': 'bg-amber-500/15 text-amber-400 border border-amber-500/25',
  'Бізнес': 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/25',
};

function ArticleCard({ article, onClick }: { article: Article; onClick: () => void }) {
  const badgeClass = categoryColors[article.category] || 'bg-slate-500/15 text-slate-400 border border-slate-500/25';

  return (
    <div
      className="tech-card rounded-2xl overflow-hidden cursor-pointer group"
      onClick={onClick}
    >
      <div className="h-48 overflow-hidden relative">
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
      <div className="p-6">
        <div className="flex items-center gap-2 text-xs text-slate-600 mb-3">
          <Clock className="w-3.5 h-3.5" />
          <span>{article.readTime} хв читання</span>
          <span>·</span>
          <span>{new Date(article.date).toLocaleDateString('uk-UA', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
        </div>
        <h2 className="text-lg font-bold text-white mb-2 group-hover:text-sky-300 transition-colors leading-snug" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
          {article.title}
        </h2>
        <p className="text-slate-500 text-sm leading-relaxed mb-4 line-clamp-3">
          {article.preview}
        </p>
        <div className="flex items-center gap-1 text-sky-400 text-sm font-medium group-hover:gap-2 transition-all">
          Читати <ChevronRight className="w-4 h-4" />
        </div>
      </div>
    </div>
  );
}

function ArticleView({ article, onBack }: { article: Article; onBack: () => void }) {
  const badgeClass = categoryColors[article.category] || 'bg-slate-500/15 text-slate-400 border border-slate-500/25';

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
            onClick={onBack}
            className="inline-flex items-center gap-2 text-slate-500 hover:text-sky-300 transition-colors mb-6 text-sm font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            Назад до блогу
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
        <div>
          {renderContent(article.content)}
        </div>
      </div>
    </div>
  );
}

export default function Blog() {
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);

  if (selectedArticle) {
    return <ArticleView article={selectedArticle} onBack={() => setSelectedArticle(null)} />;
  }

  return (
    <div className="min-h-screen bg-[#070b14]">
      <div
        className="relative flex items-end border-b border-sky-500/10 pt-32 pb-0"
        style={{backgroundImage: "url('/1-5880220769_dbda530bbd_o.jpg')", backgroundSize: 'cover', backgroundPosition: 'center', backgroundAttachment: 'scroll'}}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/40 to-[#070b14]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_50%,rgba(14,165,233,0.08)_0%,transparent_60%)]" />
        <div className="relative w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 bg-sky-500/15 border border-sky-500/25 rounded-lg flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-sky-400" />
            </div>
            <span className="text-sky-400 text-sm font-medium uppercase tracking-widest">Блог</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-3 leading-tight" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Про 3D-друк — зрозуміло і корисно
          </h1>
          <p className="text-slate-300 text-lg max-w-xl">
            Статті для тих, хто тільки знайомиться з темою, і для досвідчених майстрів.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {articles.map((article) => (
            <ArticleCard
              key={article.id}
              article={article}
              onClick={() => setSelectedArticle(article)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
